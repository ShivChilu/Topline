import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";
import { sendCustomBroadcastEmail, sendWhatsAppGroupInvitationEmail, getAppBaseUrl } from "@/lib/email";

export const dynamic = "force-dynamic";

async function getLoggedInAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  if (!token) return null;
  const decoded = verifyToken(token);
  if (!decoded || !decoded.id) return null;
  const user = await prisma.user.findUnique({
    where: { id: decoded.id },
  });
  if (!user || !user.isActive || !["ADMIN", "SUPERADMIN"].includes(user.role)) return null;
  return user;
}

function interpolateTags(template: string, student: any, event?: any): string {
  if (!template) return "";

  const eventDateFormatted = event?.date
    ? new Date(event.date).toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Upcoming Date";

  const applyUrl = event?.id ? `${getAppBaseUrl()}/events/${event.id}` : `${getAppBaseUrl()}/events`;

  const replacements: Record<string, string> = {
    name: student.name || "Student",
    studentName: student.name || "Student",
    registrationNumber: student.registrationNumber || "N/A",
    regNo: student.registrationNumber || "N/A",
    rollNo: student.registrationNumber || "N/A",
    university: student.university || "N/A",
    college: student.university || "N/A",
    city: student.city || "N/A",
    phone: student.phone || "N/A",
    mobile: student.phone || "N/A",
    gender: student.gender || "N/A",
    selectionStatus: student.selectionStatus || "UNDER_REVIEW",
    status: student.selectionStatus || "UNDER_REVIEW",
    age: student.age ? String(student.age) : "N/A",
    upiId: student.upiId || "N/A",
    email: student.email || "",
    completenessScore: student.completenessScore ? `${student.completenessScore}%` : "65%",
    profileLink: `${getAppBaseUrl()}/profile`,
    portalLink: `${getAppBaseUrl()}/events`,
    whatsappLink: event?.whatsappGroupLink || "https://chat.whatsapp.com/Fo4S0lA5xYULLJCm9p0oPh",
    mainWhatsAppLink: "https://chat.whatsapp.com/Fo4S0lA5xYULLJCm9p0oPh",
    whatsappGroupLink: event?.whatsappGroupLink || "https://chat.whatsapp.com/Fo4S0lA5xYULLJCm9p0oPh",
    shareLink: `https://api.whatsapp.com/send?text=${encodeURIComponent("Hey! Join the official Topline ODC WhatsApp group for upcoming event opportunities and catering duties: " + (event?.whatsappGroupLink || "https://chat.whatsapp.com/Fo4S0lA5xYULLJCm9p0oPh"))}`,
    shareInvitationLink: `https://api.whatsapp.com/send?text=${encodeURIComponent("Hey! Join the official Topline ODC WhatsApp group for upcoming event opportunities and catering duties: " + (event?.whatsappGroupLink || "https://chat.whatsapp.com/Fo4S0lA5xYULLJCm9p0oPh"))}`,
    // Dynamic Event Tags
    eventName: event?.name || "Topline Event",
    eventDate: eventDateFormatted,
    pickupTime: event?.reportingTime || "TBD",
    reportingTime: event?.reportingTime || "TBD",
    eventLocation: event?.location || "Venue to be announced",
    location: event?.location || "Venue to be announced",
    eventWorkType: event?.workType || "Hospitality & Catering Staff",
    workType: event?.workType || "Hospitality & Catering Staff",
    paymentPerStudent: event?.paymentPerStudent ? String(event.paymentPerStudent) : "800",
    eventPay: event?.paymentPerStudent ? String(event.paymentPerStudent) : "800",
    applyLink: applyUrl,
    eventLink: applyUrl,
  };

  let result = template;
  for (const [key, value] of Object.entries(replacements)) {
    const regexDouble = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, "gi");
    const regexSingle = new RegExp(`\\{\\s*${key}\\s*\\}`, "gi");
    result = result.replace(regexDouble, value).replace(regexSingle, value);
  }

  return result;
}

export async function POST(request: Request) {
  try {
    const admin = await getLoggedInAdmin();
    if (!admin) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const {
      studentIds,
      subject,
      message,
      eventId,
      includeBranding = true,
    } = body;

    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
      return NextResponse.json({ success: false, message: "Please select at least one student." }, { status: 400 });
    }

    if (!subject || !subject.trim()) {
      return NextResponse.json({ success: false, message: "Email subject is required." }, { status: 400 });
    }

    if (!message || !message.trim()) {
      return NextResponse.json({ success: false, message: "Email message body is required." }, { status: 400 });
    }

    let targetEvent: any = null;
    if (eventId && typeof eventId === "string" && eventId.trim() !== "ALL") {
      targetEvent = await prisma.event.findUnique({
        where: { id: eventId.trim() },
      });
    }

    // Fetch targeted students
    const students = await prisma.user.findMany({
      where: {
        id: { in: studentIds },
        role: "USER",
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        registrationNumber: true,
        university: true,
        city: true,
        gender: true,
        age: true,
        upiId: true,
        selectionStatus: true,
      },
    });

    if (students.length === 0) {
      return NextResponse.json({ success: false, message: "No valid students found." }, { status: 404 });
    }

    const isWhatsAppInvite = Boolean(
      body.isWhatsAppInvitation ||
      body.templateName === "WhatsApp Group Invitation" ||
      body.actionType === "WHATSAPP_INVITATION" ||
      (subject && subject.toLowerCase().includes("whatsapp group"))
    );

    let sentCount = 0;
    let failedCount = 0;
    const errors: string[] = [];

    // Dispatch custom emails with dynamic variable replacement per recipient
    for (const student of students) {
      if (!student.email) {
        failedCount++;
        errors.push(`${student.name} (No email address on file)`);
        continue;
      }

      const personalizedSubject = interpolateTags(subject, student, targetEvent);
      const personalizedMessage = interpolateTags(message, student, targetEvent);

      let result;
      if (isWhatsAppInvite) {
        result = await sendWhatsAppGroupInvitationEmail({
          to: student.email,
          studentName: student.name,
          userId: student.id,
          customSubject: personalizedSubject,
          customMessage: personalizedMessage,
          whatsappGroupLink: body.whatsappGroupLink || targetEvent?.whatsappGroupLink || undefined,
        });
      } else {
        result = await sendCustomBroadcastEmail({
          to: student.email,
          studentName: student.name,
          subject: personalizedSubject,
          messageBody: personalizedMessage,
          includeBranding,
          userId: student.id,
          eventId: targetEvent?.id || undefined,
          templateName: body.templateName || (targetEvent ? `Event Invitation: ${targetEvent.name}` : "Custom Student Message"),
        });
      }

      if (result.success) {
        sentCount++;
      } else {
        failedCount++;
        errors.push(`${student.name} (${result.message || "Failed to deliver"})`);
      }
    }

    // Optional admin test email copy
    let testEmailSent = false;
    if (body.sendTestCopy || body.sendTestToAdmin) {
      try {
        const sampleStudent = students[0] || {
          name: "Shiva Prasad (Admin Test)",
          registrationNumber: "ADMIN-TEST",
          university: "Topline HQ",
          city: "Hyderabad",
          phone: "9876543210",
          gender: "Male",
          selectionStatus: "SELECTED",
          age: 22,
          upiId: "admin@upi",
          email: "chiluverushivaprasad01@gmail.com",
        };
        const sampleSubject = interpolateTags(subject, sampleStudent, targetEvent);
        const sampleBody = interpolateTags(message, sampleStudent, targetEvent);

        let testRes;
        if (isWhatsAppInvite) {
          testRes = await sendWhatsAppGroupInvitationEmail({
            to: "chiluverushivaprasad01@gmail.com",
            studentName: "Shiva Prasad [Admin Test Copy]",
            userId: sampleStudent.id,
            customSubject: `[TEST COPY] ${sampleSubject}`,
            customMessage: sampleBody,
            whatsappGroupLink: body.whatsappGroupLink || targetEvent?.whatsappGroupLink || undefined,
          });
        } else {
          testRes = await sendCustomBroadcastEmail({
            to: "chiluverushivaprasad01@gmail.com",
            studentName: "Shiva Prasad [Admin Test Copy]",
            subject: `[TEST COPY] ${sampleSubject}`,
            messageBody: sampleBody,
            includeBranding,
            templateName: `${body.templateName || "Custom Message"} (Test to chiluverushivaprasad01@gmail.com)`,
          });
        }
        testEmailSent = Boolean(testRes.success);
      } catch (testErr) {
        console.error("Test email dispatch error:", testErr);
      }
    }

    // Record audit trail
    await prisma.auditLog.create({
      data: {
        adminId: admin.id,
        action: isWhatsAppInvite ? "WHATSAPP_INVITATION_EMAIL_BROADCAST" : "CUSTOM_STUDENT_EMAIL_BROADCAST",
        target: `Recipients: ${sentCount}`,
        metadata: {
          recipientCount: students.length,
          sentCount,
          failedCount,
          subject,
          isWhatsAppInvite,
          testEmailSent,
          errors: errors.slice(0, 10),
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: `Successfully dispatched email to ${sentCount} student(s)${testEmailSent ? " + test copy sent to chiluverushivaprasad01@gmail.com" : ""}.${failedCount > 0 ? ` (${failedCount} failed or skipped)` : ""}`,
      sentCount,
      failedCount,
      testEmailSent,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error: any) {
    console.error("Custom Email Broadcast Error:", error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
