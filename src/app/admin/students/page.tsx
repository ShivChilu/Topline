"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import {
  Search,
  CheckCircle,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldAlert,
  Ban,
  History,
  LayoutGrid,
  List,
  Sliders,
  Mail,
  UserCheck,
  UserX,
  Phone,
  GraduationCap,
  MapPin,
  ExternalLink,
  Plus,
  Trash2,
  Edit2,
  Check,
  CheckSquare,
  Square,
  X,
  Sparkles,
  Camera,
  AlertCircle,
  Send,
  Eye,
  Edit3,
  GripVertical,
  Copy,
  Layers,
  FileText,
  MousePointerClick,
  Activity,
  MessageSquare,
  PhoneCall,
  CalendarDays,
  Users,
  Filter,
  RefreshCw,
  ChevronDown,
} from "lucide-react";
import EmailTemplateManagerModal, { CustomEmailTemplate } from "@/components/admin/EmailTemplateManagerModal";
import {
  matchesGender,
  matchesHeight,
  matchesAge,
  matchesWeight,
} from "@/lib/candidate-filters";

interface StudentPhoto {
  id: string;
  url: string;
  photoType: "FORMAL" | "FULL_LENGTH" | "CASUAL" | "OTHER";
  caption?: string;
  isPrimary: boolean;
}

interface DynamicField {
  label: string;
  key: string;
  value: string;
}

interface StudentEmailLog {
  id: string;
  templateName?: string | null;
  subject: string;
  bodyPreview?: string | null;
  sentAt: string;
  openedAt?: string | null;
  openCount: number;
  clickedAt?: string | null;
  clickCount: number;
  clickedAction?: string | null;
  clickedUrl?: string | null;
  eventId?: string | null;
  applicationId?: string | null;
  event?: {
    id: string;
    name: string;
    date?: string | null;
  } | null;
}

export interface StudentApplication {
  id: string;
  eventId: string;
  eventName: string;
  eventDate: string | null;
  eventLocation: string;
  workType: string;
  paymentPerStudent: number;
  reportingTime: string;
  startTime?: string;
  endTime?: string;
  eventStatus: string;
  status: string;
  displayStatus: string;
  displayBadge: string;
  isAttended: boolean;
  isNoShow: boolean;
  paymentStatus: string;
  attendanceStatus?: string | null;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  attendanceRemarks?: string | null;
  callingRemarks?: string | null;
  createdAt: string;
  selectedAt?: string | null;
  confirmedAt?: string | null;
}

interface Student {
  _id: string;
  id: string;
  name: string;
  phone: string;
  email: string;
  university: string;
  universityId: string;
  registrationNumber: string;
  city: string;
  course?: string | null;
  gender: string;
  height: string;
  weight: string;
  age: number | null;
  upiId: string;
  bio: string;
  adminRemarks?: string | null;
  isBlocked?: boolean;
  blockedReason?: string | null;
  blockedAt?: string | null;
  profilePhotoUrl: string | null;
  selectionStatus: "UNDER_REVIEW" | "SELECTED" | "NOT_SELECTED" | "ON_HOLD";
  selectedAt: string | null;
  selectionEmailSentAt: string | null;
  status: "active" | "blocked";
  isActive: boolean;
  appliedCount: number;
  selectedCount: number;
  confirmedCount?: number;
  attendedCount: number;
  noShowCount?: number;
  cancelledCount: number;
  totalEarnings: number;
  completenessScore: number;
  photos: StudentPhoto[];
  dynamicFields: DynamicField[];
  emailLogs?: StudentEmailLog[];
  applications?: StudentApplication[];
  recentApplications: any[];
  createdAt: string;
}

export interface RecipientItem {
  student: Student;
  log: StudentEmailLog;
}

export interface CampaignGroup {
  key: string;
  title: string;
  subtitle: string;
  subject: string;
  templateName?: string | null;
  eventId?: string | null;
  eventName?: string | null;
  lastSentAt: string;
  firstSentAt: string;
  recipientCount: number;
  totalSent: number;
  openedCount: number;
  unopenedCount: number;
  clickedCount: number;
  confirmedCount: number;
  declinedCount: number;
  whatsappCount: number;
  openRate: number;
  clickRate: number;
  recipients: RecipientItem[];
}

interface AdminProfileField {
  id: string;
  key: string;
  label: string;
  type: string;
  description?: string;
  placeholder?: string;
  options: string[];
  isRequired: boolean;
  displayOrder: number;
  isActive: boolean;
  _count?: { values: number };
}

const PLACEHOLDER_TAGS = [
  { tag: "{{name}}", label: "Student Name", example: "Rahul Sharma", desc: "Full name of candidate" },
  { tag: "{{registrationNumber}}", label: "Roll / Reg No", example: "2023CSE1042", desc: "University Reg / Roll number" },
  { tag: "{{university}}", label: "University", example: "SRM University", desc: "College / University name" },
  { tag: "{{city}}", label: "City", example: "Jalandhar", desc: "Student home/campus city" },
  { tag: "{{phone}}", label: "Phone", example: "9876543210", desc: "Contact mobile number" },
  { tag: "{{gender}}", label: "Gender", example: "Male", desc: "Candidate gender" },
  { tag: "{{selectionStatus}}", label: "Selection Status", example: "SELECTED", desc: "Current status" },
  { tag: "{{age}}", label: "Age", example: "21", desc: "Student age" },
  { tag: "{{upiId}}", label: "UPI ID", example: "name@upi", desc: "Payment UPI ID" },
  { tag: "{{completenessScore}}", label: "Profile %", example: "65%", desc: "Profile completeness score" },
  { tag: "{{profileLink}}", label: "Profile Link", example: "https://toplineodc.co.in/profile", desc: "Direct link to student profile edit page" },
  { tag: "{{eventName}}", label: "Event Name", example: "Grand Gala Dinner", desc: "Target event name" },
  { tag: "{{eventDate}}", label: "Event Date", example: "21st September 2026", desc: "Date of event" },
  { tag: "{{pickupTime}}", label: "Pickup Time", example: "3:30 PM", desc: "Pickup / reporting time" },
  { tag: "{{reportingTime}}", label: "Reporting Time", example: "3:30 PM", desc: "Reporting time" },
  { tag: "{{eventWorkType}}", label: "Work Type", example: "STEWARDS (SNACKS BOYS) REQUIRED", desc: "Role / Service required" },
  { tag: "{{eventLocation}}", label: "Location", example: "Grand Palace, Jalandhar", desc: "Venue location" },
  { tag: "{{paymentPerStudent}}", label: "Payout", example: "₹800", desc: "Event payout per student" },
  { tag: "{{applyLink}}", label: "Apply Link", example: "https://toplineodc.co.in/events/...", desc: "Direct event application URL" },
  { tag: "{{whatsappLink}}", label: "WhatsApp Link", example: "https://chat.whatsapp.com/...", desc: "Official Topline WhatsApp group invite URL" },
  { tag: "{{shareLink}}", label: "Share Link", example: "https://api.whatsapp.com/send?text=...", desc: "WhatsApp 1-click share invitation with friends" },
];

export default function AdminStudentsPage() {
  const [activeTab, setActiveTab] = useState<"gallery" | "table" | "fields">("gallery");
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectionFilter, setSelectionFilter] = useState("ALL");
  const [photoFilter, setPhotoFilter] = useState("ALL");
  const [profileFilter, setProfileFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [genderFilter, setGenderFilter] = useState("ALL");
  const [heightFilter, setHeightFilter] = useState("ALL");
  const [ageFilter, setAgeFilter] = useState("ALL");
  const [weightFilter, setWeightFilter] = useState("ALL");
  const [cityFilter, setCityFilter] = useState("ALL");
  const [universityFilter, setUniversityFilter] = useState("ALL");
  const [eventFilterId, setEventFilterId] = useState<string>("ALL");
  const [eventFilterMode, setEventFilterMode] = useState<"NOT_APPLIED" | "APPLIED">("NOT_APPLIED");
  const [eventsList, setEventsList] = useState<any[]>([]);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [tickFilter, setTickFilter] = useState<"ALL" | "TICKED" | "NON_TICKED">("ALL");

  // Dynamic Multi-Event Selection & Common Student Comparison
  const [selectedEventIds, setSelectedEventIds] = useState<string[]>([]);
  const [multiEventMatchMode, setMultiEventMatchMode] = useState<
    "COMMON_ATTENDED" | "COMMON_APPLIED" | "ANY_ATTENDED" | "ANY_APPLIED" | "NOT_ATTENDED" | "NOT_APPLIED"
  >("COMMON_ATTENDED");
  const [isEventPickerOpen, setIsEventPickerOpen] = useState(false);
  const [eventPickerSearch, setEventPickerSearch] = useState("");
  const eventPickerRef = useRef<HTMLDivElement | null>(null);

  // Current Logged-in Admin & Super Admin Permissions
  const [currentAdmin, setCurrentAdmin] = useState<any>(null);
  const isSuperAdmin = (currentAdmin?.role || "").toLowerCase() === "superadmin";

  // Super Admin Contact Details Editing
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [editPhoneValue, setEditPhoneValue] = useState("");
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [editEmailValue, setEditEmailValue] = useState("");
  const [savingContact, setSavingContact] = useState(false);

  // Close event picker on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (eventPickerRef.current && !eventPickerRef.current.contains(e.target as Node)) {
        setIsEventPickerOpen(false);
      }
    };
    if (isEventPickerOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isEventPickerOpen]);

  const toggleEventSelection = (eventId: string) => {
    setSelectedEventIds((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
  };

  // Email Campaign & Engagement Filter
  const [selectedCampaignKey, setSelectedCampaignKey] = useState<string>("ALL");
  const [selectedEmailStatusFilter, setSelectedEmailStatusFilter] = useState<
    "ALL" | "SENT" | "OPENED" | "UNOPENED" | "CLICKED" | "CONFIRMED" | "DECLINED" | "WHATSAPP" | "NOT_IN_WHATSAPP"
  >("ALL");
  const [isCampaignDetailsModalOpen, setIsCampaignDetailsModalOpen] = useState(false);
  const [campaignSearchQuery, setCampaignSearchQuery] = useState("");
  const [campaignRecipientTab, setCampaignRecipientTab] = useState<
    "ALL" | "OPENED" | "UNOPENED" | "CONFIRMED" | "DECLINED" | "WHATSAPP" | "NOT_IN_WHATSAPP"
  >("ALL");

  // Selection & Bulk
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Detail Modal & Photo Lightbox
  const [inspectStudent, setInspectStudent] = useState<Student | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);
  const [inspectEventFilter, setInspectEventFilter] = useState<"ALL" | "ATTENDED" | "NO_SHOW" | "CONFIRMED" | "APPLIED">("ALL");
  const [customNote, setCustomNote] = useState("");
  const [savingRemarks, setSavingRemarks] = useState(false);
  const [sendEmailToggle, setSendEmailToggle] = useState(true);

  // Block Student Modal state
  const [blockingStudent, setBlockingStudent] = useState<Student | null>(null);
  const [blockReasonInput, setBlockReasonInput] = useState("");
  const [sendBlockEmailCheckbox, setSendBlockEmailCheckbox] = useState(true);
  const [isBlockingSubmitting, setIsBlockingSubmitting] = useState(false);

  // Custom Email Broadcast & Single Message Modal
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailSelectedEventId, setEmailSelectedEventId] = useState<string>("ALL");
  const [emailTargetStudents, setEmailTargetStudents] = useState<Student[]>([]);
  const [customEmailSubject, setCustomEmailSubject] = useState("Important Update from Topline ODC — {{name}}");
  const [customEmailBody, setCustomEmailBody] = useState(
    "Hi {{name}},\n\nWe have an important update regarding your Topline ODC profile (Roll No: {{registrationNumber}}).\n\nPlease log in to the student portal to review the latest schedule and updates.\n\nBest regards,\nTopline Operations Team"
  );
  const [customEmailBranding, setCustomEmailBranding] = useState(true);
  const [sendTestEmailCopy, setSendTestEmailCopy] = useState(true);
  const [emailSending, setEmailSending] = useState(false);
  const [emailTab, setEmailTab] = useState<"compose" | "preview">("compose");
  const [isWhatsAppInviteMode, setIsWhatsAppInviteMode] = useState(false);
  const [whatsappGroupLinkInput, setWhatsappGroupLinkInput] = useState("https://chat.whatsapp.com/Fo4S0lA5xYULLJCm9p0oPh");
  const messageTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const subjectInputRef = useRef<HTMLInputElement | null>(null);
  const [lastFocusedField, setLastFocusedField] = useState<"subject" | "body">("body");

  // Template Manager Modal
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [customTemplates, setCustomTemplates] = useState<CustomEmailTemplate[]>([]);

  const fetchEmailTemplates = async () => {
    try {
      const res = await fetch("/api/admin/email-templates?category=STUDENT");
      const data = await res.json();
      if (data.success && Array.isArray(data.templates)) {
        setCustomTemplates(data.templates);
      }
    } catch (err) {
      console.error("Error fetching email templates:", err);
    }
  };

  const fetchEvents = async () => {
    try {
      const res = await fetch("/api/admin/events");
      const data = await res.json();
      if (data.success && Array.isArray(data.events)) {
        setEventsList(data.events);
      }
    } catch (err) {
      console.error("Error fetching events list:", err);
    }
  };

  // Fields Management
  const [fields, setFields] = useState<AdminProfileField[]>([]);
  const [fieldsLoading, setFieldsLoading] = useState(false);
  const [newFieldKey, setNewFieldKey] = useState("");
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldType, setNewFieldType] = useState("TEXT");
  const [newFieldRequired, setNewFieldRequired] = useState(false);
  const [newFieldOptions, setNewFieldOptions] = useState("");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectionFilter !== "ALL") params.append("selectionStatus", selectionFilter);
      if (photoFilter !== "ALL") params.append("photoFilter", photoFilter);
      if (profileFilter !== "ALL") params.append("profileFilter", profileFilter);
      if (statusFilter !== "ALL") params.append("status", statusFilter);

      const res = await fetch(`/api/admin/students?${params.toString()}`);
      if (!res.ok) {
        let msg = `Server returned status ${res.status}`;
        try {
          const errData = await res.json();
          if (errData.message) msg = errData.message;
        } catch {
          // ignore non-json error
        }
        console.error("Fetch students failed:", msg);
        showToast(msg);
        return;
      }

      const data = await res.json();
      if (data.success) {
        setStudents(data.students || []);
      } else {
        console.error("Failed to load students:", data.message);
        showToast(data.message || "Failed to load students list.");
      }
    } catch (err: any) {
      console.error("Error fetching students:", err);
      showToast(err?.message || "Network error fetching students list.");
    } finally {
      setLoading(false);
    }
  };

  const fetchFields = async () => {
    try {
      setFieldsLoading(true);
      const res = await fetch("/api/admin/student-fields");
      const data = await res.json();
      if (data.success) {
        setFields(data.fields || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFieldsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmailTemplates();
    fetchEvents();
    fetch("/api/admin/users/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success) {
          setCurrentAdmin(data);
        }
      })
      .catch((err) => console.error("Error fetching current admin:", err));
  }, []);

  useEffect(() => {
    if (activeTab === "fields") {
      fetchFields();
    } else {
      fetchStudents();
    }
  }, [selectionFilter, photoFilter, profileFilter, statusFilter, activeTab]);

  // Handle Escape key to close lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxPhoto(null);
      }
    };
    if (lightboxPhoto) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [lightboxPhoto]);

  // Open inspect student modal and populate current remarks
  const openInspectStudent = (student: Student) => {
    setInspectStudent(student);
    setCustomNote(student.adminRemarks || "");
    setInspectEventFilter("ALL");
    setIsEditingPhone(false);
    setIsEditingEmail(false);
    setEditPhoneValue(student.phone || "");
    setEditEmailValue(student.email || "");
  };

  const handleSaveStudentPhone = async () => {
    if (!inspectStudent) return;
    const clean = editPhoneValue.trim();
    if (!clean) {
      showToast("Phone number cannot be blank.");
      return;
    }
    const digits = clean.replace(/\D/g, "");
    if (digits.length < 10) {
      showToast("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setSavingContact(true);
      const res = await fetch("/api/admin/students", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: inspectStudent.id,
          phone: clean,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.message || "Failed to update phone number.");
        return;
      }

      const updatedPhone = data.student?.phone || clean;
      setInspectStudent((prev: any) => (prev ? { ...prev, phone: updatedPhone } : null));
      setStudents((prev) =>
        prev.map((s) => (s.id === inspectStudent.id ? { ...s, phone: updatedPhone } : s))
      );
      setIsEditingPhone(false);
      showToast("Mobile number updated successfully by Super Admin!");
    } catch (err: any) {
      console.error("Save phone error:", err);
      showToast(err.message || "Failed to update phone number.");
    } finally {
      setSavingContact(false);
    }
  };

  const handleSaveStudentEmail = async () => {
    if (!inspectStudent) return;
    const clean = editEmailValue.trim().toLowerCase();
    if (!clean) {
      showToast("Email address cannot be blank.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(clean)) {
      showToast("Please enter a valid email address.");
      return;
    }

    try {
      setSavingContact(true);
      const res = await fetch("/api/admin/students", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: inspectStudent.id,
          email: clean,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.message || "Failed to update email address.");
        return;
      }

      const updatedEmail = data.student?.email || clean;
      setInspectStudent((prev: any) => (prev ? { ...prev, email: updatedEmail } : null));
      setStudents((prev) =>
        prev.map((s) => (s.id === inspectStudent.id ? { ...s, email: updatedEmail } : s))
      );
      setIsEditingEmail(false);
      showToast("Email address updated successfully by Super Admin!");
    } catch (err: any) {
      console.error("Save email error:", err);
      showToast(err.message || "Failed to update email address.");
    } finally {
      setSavingContact(false);
    }
  };

  // Handle single candidate selection change with optimistic update
  const handleUpdateSelection = async (
    studentId: string,
    nextStatus: "SELECTED" | "NOT_SELECTED" | "UNDER_REVIEW" | "ON_HOLD",
    notes?: string
  ) => {
    try {
      setActionLoading(studentId);

      // Optimistic update
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, selectionStatus: nextStatus } : s))
      );
      if (inspectStudent && inspectStudent.id === studentId) {
        setInspectStudent((prev) => (prev ? { ...prev, selectionStatus: nextStatus } : null));
      }

      const res = await fetch(`/api/admin/students/${studentId}/selection`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selectionStatus: nextStatus,
          notes: notes !== undefined ? notes : customNote || undefined,
          sendEmail: sendEmailToggle,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast(`Student status updated to ${nextStatus}${sendEmailToggle ? " & email dispatched" : ""}.`);
      } else {
        showToast(`Warning: ${data.message}`);
        fetchStudents(); // revert on failure
      }
    } catch (err: any) {
      console.error(err);
      showToast("Failed to update status.");
      fetchStudents();
    } finally {
      setActionLoading(null);
    }
  };

  // Save remarks note for a student
  const handleSaveRemarks = async (studentId: string, noteText: string) => {
    try {
      setSavingRemarks(true);
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, adminRemarks: noteText } : s))
      );
      if (inspectStudent && inspectStudent.id === studentId) {
        setInspectStudent((prev) => (prev ? { ...prev, adminRemarks: noteText } : null));
      }

      const res = await fetch(`/api/admin/students`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          adminRemarks: noteText,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast("✓ Remarks saved successfully.");
      } else {
        showToast(data.message || "Failed to save remarks.");
      }
    } catch (err) {
      console.error(err);
      showToast("Error saving remarks.");
    } finally {
      setSavingRemarks(false);
    }
  };

  // Handle bulk selection update
  const handleBulkSelection = async (nextStatus: "SELECTED" | "NOT_SELECTED" | "UNDER_REVIEW" | "ON_HOLD") => {
    if (selectedStudentIds.length === 0) return;
    if (!confirm(`Are you sure you want to mark ${selectedStudentIds.length} candidate(s) as ${nextStatus}?`)) return;

    try {
      setActionLoading("bulk");
      const res = await fetch("/api/admin/students", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentIds: selectedStudentIds,
          selectionStatus: nextStatus,
          sendEmail: sendEmailToggle,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        setSelectedStudentIds([]);
        fetchStudents();
      }
    } catch (err) {
      console.error(err);
      showToast("Bulk update failed.");
    } finally {
      setActionLoading(null);
    }
  };

  // Permanently delete a single student
  const handleDeleteStudent = async (studentId: string, studentName: string) => {
    if (
      !confirm(
        `Are you sure you want to PERMANENTLY delete student "${studentName}"?\n\nThis will remove their permanent profile, photos, and all event applications. This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setActionLoading(studentId);
      const res = await fetch(`/api/admin/students?id=${studentId}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        showToast(`✓ Student "${studentName}" permanently deleted.`);
        setStudents((prev) => prev.filter((s) => s.id !== studentId));
        setSelectedStudentIds((prev) => prev.filter((id) => id !== studentId));
        if (inspectStudent && inspectStudent.id === studentId) {
          setInspectStudent(null);
        }
      } else {
        alert(data.message || "Failed to delete student.");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting student.");
    } finally {
      setActionLoading(null);
    }
  };

  // Permanently delete multiple selected students
  const handleBulkDeleteStudents = async () => {
    if (selectedStudentIds.length === 0) return;
    if (
      !confirm(
        `Are you sure you want to PERMANENTLY delete ${selectedStudentIds.length} selected student accounts?\n\nAll photos, applications, and profile data will be permanently removed. This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setActionLoading("bulk");
      const res = await fetch(`/api/admin/students?ids=${selectedStudentIds.join(",")}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        showToast(`✓ ${data.count || selectedStudentIds.length} student account(s) permanently deleted.`);
        setStudents((prev) => prev.filter((s) => !selectedStudentIds.includes(s.id)));
        setSelectedStudentIds([]);
      } else {
        alert(data.message || "Bulk delete failed.");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting students.");
    } finally {
      setActionLoading(null);
    }
  };

  // Open Custom Email Modal for single or multiple students
  const openCustomEmailModal = (targetList: Student[]) => {
    if (!targetList || targetList.length === 0) return;
    setEmailTargetStudents(targetList);
    setIsWhatsAppInviteMode(false);
    setEmailTab("compose");
    if (eventFilterId && eventFilterId !== "ALL") {
      setEmailSelectedEventId(eventFilterId);
    } else if (eventsList.length > 0 && emailSelectedEventId === "ALL") {
      setEmailSelectedEventId(eventsList[0]?.id || "ALL");
    }
    setEmailModalOpen(true);
  };

  // Open dedicated WhatsApp Invitation Modal with 2 clear buttons (Join WhatsApp Group & Share Invitation)
  const openWhatsAppInviteModal = (targetList: Student[]) => {
    if (!targetList || targetList.length === 0) return;
    setEmailTargetStudents(targetList);
    setIsWhatsAppInviteMode(true);
    setCustomEmailSubject("Topline ODC: Join our Official WhatsApp Group & Work Together with Friends 🚀");
    setCustomEmailBody(
      "Hi {{name}},\n\nWe're excited to have you registered with Topline ODC!\n\nTap the buttons above to join our official WhatsApp group and share the invite with your friends so you can work events together!\n\n⭐ Why Join the WhatsApp Group?\n• 🔔 Instant Event Alerts: First access as soon as new event slots and shifts open.\n• 🤝 Work Together with Friends: Coordinate duty schedules and work the same shifts with your college buddies.\n• 💬 Direct Coordinator Support: Fast answers on timings, transport, grooming rules, and verified payouts.\n\nBest regards,\nTopline ODC Operations & Student Recruitment Team"
    );
    setEmailTab("compose");
    setEmailModalOpen(true);
  };

  // Insert placeholder tag into subject or message body
  const insertTag = (tag: string) => {
    if (lastFocusedField === "subject") {
      const input = subjectInputRef.current;
      if (!input) {
        setCustomEmailSubject((prev) => (prev ? prev + " " + tag : tag));
        return;
      }
      const start = input.selectionStart || 0;
      const end = input.selectionEnd || 0;
      const text = customEmailSubject;
      const before = text.substring(0, start);
      const after = text.substring(end, text.length);
      setCustomEmailSubject(before + tag + after);
      setTimeout(() => {
        input.focus();
        input.setSelectionRange(start + tag.length, start + tag.length);
      }, 0);
    } else {
      const textarea = messageTextareaRef.current;
      if (!textarea) {
        setCustomEmailBody((prev) => (prev ? prev + " " + tag : tag));
        return;
      }
      const start = textarea.selectionStart || 0;
      const end = textarea.selectionEnd || 0;
      const text = customEmailBody;
      const before = text.substring(0, start);
      const after = text.substring(end, text.length);
      setCustomEmailBody(before + tag + after);
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + tag.length, start + tag.length);
      }, 0);
    }
  };

  // Dispatch custom email broadcast / single email
  const handleSendCustomEmail = async () => {
    if (emailTargetStudents.length === 0) return;
    if (!customEmailSubject.trim()) {
      showToast("Please enter an email subject.");
      return;
    }
    if (!customEmailBody.trim()) {
      showToast("Please enter email message content.");
      return;
    }

    try {
      setEmailSending(true);
      const chosenEventId =
        emailSelectedEventId !== "ALL"
          ? emailSelectedEventId
          : eventFilterId !== "ALL"
          ? eventFilterId
          : undefined;

      const res = await fetch("/api/admin/students/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentIds: emailTargetStudents.map((s) => s.id),
          subject: customEmailSubject,
          message: customEmailBody,
          includeBranding: customEmailBranding,
          sendTestCopy: sendTestEmailCopy,
          eventId: chosenEventId,
          isWhatsAppInvitation: isWhatsAppInviteMode,
          whatsappGroupLink: whatsappGroupLinkInput.trim() || undefined,
          templateName: isWhatsAppInviteMode ? "WhatsApp Group Invitation" : undefined,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast(data.message || `Email successfully sent to ${emailTargetStudents.length} student(s).`);
        setEmailModalOpen(false);
      } else {
        showToast(`Warning: ${data.message}`);
      }
    } catch (err: any) {
      console.error(err);
      showToast(err?.message || "Failed to dispatch emails.");
    } finally {
      setEmailSending(false);
    }
  };

  // Helper to interpolate tags for live preview
  const getPreviewText = (template: string) => {
    if (!template) return "";
    const student = emailTargetStudents[0] || students[0] || {
      name: "Rahul Sharma",
      registrationNumber: "2023CSE1042",
      university: "SRM University",
      city: "Jalandhar",
      phone: "9876543210",
      gender: "Male",
      selectionStatus: "SELECTED",
      age: 21,
      upiId: "rahul@okaxis",
      email: "rahul@example.com",
    };

    const targetEventId =
      emailSelectedEventId !== "ALL"
        ? emailSelectedEventId
        : eventFilterId !== "ALL"
        ? eventFilterId
        : eventsList[0]?.id;
    const targetEvent = eventsList.find((e: any) => e.id === targetEventId) || eventsList[0];

    const baseUrl = typeof window !== "undefined" ? window.location.origin : "https://www.toplineodc.co.in";
    const eventApplyUrl = targetEvent ? `${baseUrl}/events/${targetEvent.id}` : `${baseUrl}/events`;

    let formattedDate = "Upcoming Date";
    if (targetEvent?.date) {
      const d = new Date(targetEvent.date);
      const day = d.getDate();
      const suffix =
        day % 10 === 1 && day !== 11
          ? "st"
          : day % 10 === 2 && day !== 12
          ? "nd"
          : day % 10 === 3 && day !== 13
          ? "rd"
          : "th";
      const month = d.toLocaleDateString("en-IN", { month: "long" });
      const year = d.getFullYear();
      formattedDate = `${day}${suffix} ${month} ${year}`;
    }

    const eventPickup = targetEvent?.reportingTime || targetEvent?.startTime || "3:30 PM";
    const eventWork = targetEvent?.workType || "STEWARDS (SNACKS BOYS) REQUIRED";
    const eventLoc = targetEvent?.location || "Grand Palace, Jalandhar";
    const eventNameStr = targetEvent?.name || "Topline ODC Event";
    const eventPay = targetEvent?.paymentPerStudent ? `₹${targetEvent.paymentPerStudent}` : "₹800";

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
      completenessScore: (student as any).completenessScore ? `${(student as any).completenessScore}%` : "65%",
      profileLink: `${baseUrl}/profile`,
      portalLink: `${baseUrl}/events`,
      eventName: eventNameStr,
      eventDate: formattedDate,
      pickupTime: eventPickup,
      reportingTime: eventPickup,
      eventWorkType: eventWork,
      workType: eventWork,
      eventLocation: eventLoc,
      location: eventLoc,
      paymentPerStudent: eventPay,
      eventPay: eventPay,
      applyLink: eventApplyUrl,
      eventLink: eventApplyUrl,
      whatsappLink: whatsappGroupLinkInput.trim() || "https://chat.whatsapp.com/Fo4S0lA5xYULLJCm9p0oPh",
      mainWhatsAppLink: whatsappGroupLinkInput.trim() || "https://chat.whatsapp.com/Fo4S0lA5xYULLJCm9p0oPh",
      whatsappGroupLink: whatsappGroupLinkInput.trim() || "https://chat.whatsapp.com/Fo4S0lA5xYULLJCm9p0oPh",
      shareLink: `https://api.whatsapp.com/send?text=${encodeURIComponent("Hey! Join the official Topline ODC WhatsApp group for upcoming event opportunities and catering duties: " + (whatsappGroupLinkInput.trim() || "https://chat.whatsapp.com/Fo4S0lA5xYULLJCm9p0oPh"))}`,
    };

    let result = template;
    for (const [key, value] of Object.entries(replacements)) {
      const regexDouble = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, "gi");
      const regexSingle = new RegExp(`\\{\\s*${key}\\s*\\}`, "gi");
      result = result.replace(regexDouble, value).replace(regexSingle, value);
    }
    return result;
  };


  // Open block modal for student
  const handleOpenBlockModal = (student: Student) => {
    setBlockingStudent(student);
    setBlockReasonInput(student.blockedReason || student.adminRemarks || "");
    setSendBlockEmailCheckbox(true);
  };

  // Unblock student account
  const handleUnblockStudent = async (student: Student) => {
    if (!confirm(`Are you sure you want to unblock "${student.name}"? This will restore their account and lift application restrictions on their Roll No (${student.registrationNumber || "N/A"}), Phone (${student.phone || "N/A"}), and Email.`)) return;

    try {
      setActionLoading(student.id);
      const res = await fetch("/api/admin/students", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: student.id, status: "active" }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || "Student unblocked successfully.");
        setStudents((prev) =>
          prev.map((s) => (s.id === student.id ? { ...s, status: "active", isBlocked: false, isActive: true, blockedReason: null } : s))
        );
        if (inspectStudent && inspectStudent.id === student.id) {
          setInspectStudent((prev) => (prev ? { ...prev, status: "active", isBlocked: false, isActive: true, blockedReason: null } : null));
        }
      } else {
        showToast(data.message || "Failed to unblock student.");
      }
    } catch (err) {
      console.error(err);
      showToast("Error unblocking student.");
    } finally {
      setActionLoading(null);
    }
  };

  // Confirm block student account with remarks and email dispatch
  const handleConfirmBlock = async () => {
    if (!blockingStudent) return;
    const reason = blockReasonInput.trim();
    if (!reason) {
      alert("Please enter the reason / remarks for blocking this student.");
      return;
    }

    try {
      setIsBlockingSubmitting(true);
      const res = await fetch("/api/admin/students", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: blockingStudent.id,
          status: "blocked",
          reason: reason,
          adminRemarks: reason,
          sendEmail: sendBlockEmailCheckbox,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || "Student account blocked.");
        setStudents((prev) =>
          prev.map((s) =>
            s.id === blockingStudent.id
              ? {
                  ...s,
                  status: "blocked",
                  isBlocked: true,
                  isActive: false,
                  blockedReason: reason,
                  adminRemarks: reason,
                }
              : s
          )
        );
        if (inspectStudent && inspectStudent.id === blockingStudent.id) {
          setInspectStudent((prev) =>
            prev
              ? {
                  ...prev,
                  status: "blocked",
                  isBlocked: true,
                  isActive: false,
                  blockedReason: reason,
                  adminRemarks: reason,
                }
              : null
          );
        }
        setBlockingStudent(null);
      } else {
        showToast(data.message || "Failed to block student.");
      }
    } catch (err) {
      console.error(err);
      showToast("Error blocking student account.");
    } finally {
      setIsBlockingSubmitting(false);
    }
  };

  // Toggle active/blocked status
  const handleToggleBlock = (student: Student) => {
    const isCurrentlyBlocked = student.status === "blocked" || student.isBlocked;
    if (isCurrentlyBlocked) {
      handleUnblockStudent(student);
    } else {
      handleOpenBlockModal(student);
    }
  };

  // Create new profile field
  const handleCreateField = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFieldKey || !newFieldLabel) {
      alert("Key and Label are required.");
      return;
    }

    try {
      const optionsArray = newFieldOptions
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/admin/student-fields", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: newFieldKey,
          label: newFieldLabel,
          type: newFieldType,
          isRequired: newFieldRequired,
          options: optionsArray,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast("Profile field created successfully!");
        setNewFieldKey("");
        setNewFieldLabel("");
        setNewFieldOptions("");
        setNewFieldRequired(false);
        fetchFields();
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
      alert("Error creating profile field.");
    }
  };

  // Delete profile field
  const handleDeleteField = async (fieldId: string) => {
    if (!confirm("Are you sure you want to delete this custom profile field? All candidate answers for it will be removed.")) return;
    try {
      const res = await fetch(`/api/admin/student-fields?id=${fieldId}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        showToast("Field deleted.");
        fetchFields();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Stats calculation
  const stats = useMemo(() => {
    const total = students.length;
    const selected = students.filter((s) => s.selectionStatus === "SELECTED").length;
    const underReview = students.filter((s) => s.selectionStatus === "UNDER_REVIEW").length;
    const onHold = students.filter((s) => s.selectionStatus === "ON_HOLD").length;
    const notSelected = students.filter((s) => s.selectionStatus === "NOT_SELECTED").length;
    const withPhotos = students.filter((s) => s.profilePhotoUrl || s.photos.length > 0).length;
    const pending100 = students.filter((s) => (s.completenessScore >= 100) && s.selectionStatus === "UNDER_REVIEW").length;

    // Multi-event application frequencies
    const applied3Plus = students.filter((s) => (s.applications || []).length >= 3).length;
    const applied2 = students.filter((s) => (s.applications || []).length === 2).length;
    const applied1 = students.filter((s) => (s.applications || []).length === 1).length;
    const appliedZero = students.filter((s) => (s.applications || []).length === 0).length;
    const appliedAtLeast1 = students.filter((s) => (s.applications || []).length >= 1).length;
    const appliedAtLeast2 = students.filter((s) => (s.applications || []).length >= 2).length;

    return {
      total,
      selected,
      underReview,
      onHold,
      notSelected,
      withPhotos,
      pending100,
      applied3Plus,
      applied2,
      applied1,
      appliedZero,
      appliedAtLeast1,
      appliedAtLeast2,
    };
  }, [students]);

  // Helper: Did student attend a specific event?
  const didStudentAttendEvent = (student: Student, eventId: string): boolean => {
    const app = (student.applications || []).find((a) => a.eventId === eventId);
    if (!app) return false;
    return Boolean(
      app.isAttended ||
      app.attendanceStatus === "PRESENT" ||
      app.status === "ATTENDED"
    );
  };

  // Helper: Did student apply for a specific event?
  const didStudentApplyEvent = (student: Student, eventId: string): boolean => {
    return (student.applications || []).some((a) => a.eventId === eventId);
  };

  // Real-time dynamic comparison stats for selected events
  const selectedEventsStats = useMemo(() => {
    if (selectedEventIds.length === 0) {
      return { commonAttended: 0, commonApplied: 0, anyAttended: 0, anyApplied: 0, notAttended: 0, notApplied: 0 };
    }

    if (selectedEventIds.length === 1) {
      const evId = selectedEventIds[0];
      const attended = students.filter((s) => didStudentAttendEvent(s, evId)).length;
      const applied = students.filter((s) => didStudentApplyEvent(s, evId)).length;
      return {
        commonAttended: attended,
        commonApplied: applied,
        anyAttended: attended,
        anyApplied: applied,
        notAttended: students.length - attended,
        notApplied: students.length - applied,
      };
    }

    // 2 or more events (Dynamic Intersection / Common candidates across all selected events)
    const commonAttended = students.filter((s) =>
      selectedEventIds.every((evId) => didStudentAttendEvent(s, evId))
    ).length;

    const commonApplied = students.filter((s) =>
      selectedEventIds.every((evId) => didStudentApplyEvent(s, evId))
    ).length;

    const anyAttended = students.filter((s) =>
      selectedEventIds.some((evId) => didStudentAttendEvent(s, evId))
    ).length;

    const anyApplied = students.filter((s) =>
      selectedEventIds.some((evId) => didStudentApplyEvent(s, evId))
    ).length;

    return {
      commonAttended,
      commonApplied,
      anyAttended,
      anyApplied,
      notAttended: students.length - anyAttended,
      notApplied: students.length - anyApplied,
    };
  }, [students, selectedEventIds]);

  // Aggregate Email Communication & Action Analytics
  const emailAnalytics = useMemo(() => {
    let totalEmailsSent = 0;
    let openedEmailsCount = 0;
    let unopenedEmailsCount = 0;
    let clickedCount = 0;
    let confirmedCount = 0;
    let declinedCount = 0;
    let whatsappJoinedCount = 0;
    let candidatesEmailedCount = 0;

    students.forEach((student) => {
      const logs = student.emailLogs || [];
      if (logs.length > 0) {
        candidatesEmailedCount++;
        totalEmailsSent += logs.length;
        logs.forEach((log) => {
          if (log.openedAt || log.openCount > 0) {
            openedEmailsCount++;
          } else {
            unopenedEmailsCount++;
          }

          if (log.clickedAt || log.clickCount > 0) {
            clickedCount++;
            if (log.clickedAction === "CONFIRM_YES") confirmedCount++;
            else if (log.clickedAction === "DECLINE_NO") declinedCount++;
            else if (log.clickedAction === "JOIN_WHATSAPP") whatsappJoinedCount++;
          }
        });
      }
    });

    const openRate = totalEmailsSent > 0 ? Math.round((openedEmailsCount / totalEmailsSent) * 100) : 0;
    const clickRate = openedEmailsCount > 0 ? Math.round((clickedCount / openedEmailsCount) * 100) : 0;

    return {
      totalEmailsSent,
      candidatesEmailedCount,
      openedEmailsCount,
      unopenedEmailsCount,
      clickedCount,
      confirmedCount,
      declinedCount,
      whatsappJoinedCount,
      openRate,
      clickRate,
    };
  }, [students]);

  // Group Email Logs into Distinct Campaigns / Batches
  const campaignsList = useMemo<CampaignGroup[]>(() => {
    const map = new Map<
      string,
      {
        key: string;
        subject: string;
        templateName?: string | null;
        eventId?: string | null;
        eventName?: string | null;
        sentDates: number[];
        recipientsMap: Map<string, RecipientItem>;
      }
    >();

    students.forEach((student) => {
      (student.emailLogs || []).forEach((log) => {
        const subjectClean = (log.subject || "").trim();
        const templateClean = (log.templateName || "").trim();
        const evId = log.eventId || log.event?.id || "";
        const evName = log.event?.name || "";

        let key = "";
        if (evId) {
          key = `event_${evId}_${templateClean.toLowerCase() || subjectClean.toLowerCase()}`;
        } else if (templateClean) {
          key = `template_${templateClean.toLowerCase()}_${subjectClean.toLowerCase()}`;
        } else if (subjectClean) {
          key = `subject_${subjectClean.toLowerCase()}`;
        } else {
          key = `log_${log.id}`;
        }

        if (!map.has(key)) {
          map.set(key, {
            key,
            subject: subjectClean || "Candidate Broadcast",
            templateName: templateClean || null,
            eventId: evId || null,
            eventName: evName || null,
            sentDates: [],
            recipientsMap: new Map(),
          });
        }

        const group = map.get(key)!;
        const sentTime = new Date(log.sentAt || 0).getTime();
        if (!isNaN(sentTime)) group.sentDates.push(sentTime);

        const existing = group.recipientsMap.get(student.id);
        if (!existing) {
          group.recipientsMap.set(student.id, { student, log });
        } else {
          const existingScore = existing.log.clickedAt ? 2 : existing.log.openedAt ? 1 : 0;
          const currentScore = log.clickedAt ? 2 : log.openedAt ? 1 : 0;
          if (
            currentScore > existingScore ||
            new Date(log.sentAt).getTime() > new Date(existing.log.sentAt).getTime()
          ) {
            group.recipientsMap.set(student.id, { student, log });
          }
        }
      });
    });

    const result: CampaignGroup[] = [];

    map.forEach((item) => {
      const recipients = Array.from(item.recipientsMap.values());
      const recipientCount = recipients.length;
      if (recipientCount === 0) return;

      const sortedDates = item.sentDates.sort((a, b) => b - a);
      const lastSentAt = sortedDates[0] ? new Date(sortedDates[0]).toISOString() : new Date().toISOString();
      const firstSentAt = sortedDates[sortedDates.length - 1]
        ? new Date(sortedDates[sortedDates.length - 1]).toISOString()
        : lastSentAt;

      let openedCount = 0;
      let unopenedCount = 0;
      let clickedCount = 0;
      let confirmedCount = 0;
      let declinedCount = 0;
      let whatsappCount = 0;

      recipients.forEach(({ log }) => {
        if (log.openedAt || log.openCount > 0) {
          openedCount++;
        } else {
          unopenedCount++;
        }

        if (log.clickedAt || log.clickCount > 0) {
          clickedCount++;
          if (log.clickedAction === "CONFIRM_YES") confirmedCount++;
          else if (log.clickedAction === "DECLINE_NO") declinedCount++;
          else if (log.clickedAction === "JOIN_WHATSAPP") whatsappCount++;
        }
      });

      const openRate = recipientCount > 0 ? Math.round((openedCount / recipientCount) * 100) : 0;
      const clickRate = openedCount > 0 ? Math.round((clickedCount / openedCount) * 100) : 0;

      let title = item.subject;
      if (item.eventName) {
        title = `${item.eventName} — ${item.templateName ? item.templateName.replace(/_/g, " ") : item.subject}`;
      } else if (item.templateName) {
        title = `${item.templateName.replace(/_/g, " ")}: ${item.subject}`;
      }

      const formattedDate = new Date(lastSentAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });

      const subtitle = `Sent to ${recipientCount} candidate${recipientCount === 1 ? "" : "s"} • ${formattedDate}`;

      result.push({
        key: item.key,
        title,
        subtitle,
        subject: item.subject,
        templateName: item.templateName,
        eventId: item.eventId,
        eventName: item.eventName,
        lastSentAt,
        firstSentAt,
        recipientCount,
        totalSent: recipientCount,
        openedCount,
        unopenedCount,
        clickedCount,
        confirmedCount,
        declinedCount,
        whatsappCount,
        openRate,
        clickRate,
        recipients,
      });
    });

    return result.sort((a, b) => new Date(b.lastSentAt).getTime() - new Date(a.lastSentAt).getTime());
  }, [students]);

  const activeCampaign = useMemo(() => {
    if (selectedCampaignKey === "ALL") return null;
    return campaignsList.find((c) => c.key === selectedCampaignKey) || null;
  }, [selectedCampaignKey, campaignsList]);

  // Active Email Communication & Action Analytics (respects selected Campaign)
  const activeEmailAnalytics = useMemo(() => {
    if (activeCampaign) {
      return {
        title: activeCampaign.title,
        subtitle: activeCampaign.subtitle,
        totalEmailsSent: activeCampaign.totalSent,
        candidatesEmailedCount: activeCampaign.recipientCount,
        openedEmailsCount: activeCampaign.openedCount,
        unopenedEmailsCount: activeCampaign.unopenedCount,
        clickedCount: activeCampaign.clickedCount,
        confirmedCount: activeCampaign.confirmedCount,
        declinedCount: activeCampaign.declinedCount,
        whatsappJoinedCount: activeCampaign.whatsappCount,
        openRate: activeCampaign.openRate,
        clickRate: activeCampaign.clickRate,
      };
    }

    return {
      title: "All Dispatched Broadcasts & Email Notifications",
      subtitle: `Across all ${emailAnalytics.candidatesEmailedCount} candidates (${emailAnalytics.totalEmailsSent} total emails dispatched)`,
      totalEmailsSent: emailAnalytics.totalEmailsSent,
      candidatesEmailedCount: emailAnalytics.candidatesEmailedCount,
      openedEmailsCount: emailAnalytics.openedEmailsCount,
      unopenedEmailsCount: emailAnalytics.unopenedEmailsCount,
      clickedCount: emailAnalytics.clickedCount,
      confirmedCount: emailAnalytics.confirmedCount,
      declinedCount: emailAnalytics.declinedCount,
      whatsappJoinedCount: emailAnalytics.whatsappJoinedCount,
      openRate: emailAnalytics.openRate,
      clickRate: emailAnalytics.clickRate,
    };
  }, [activeCampaign, emailAnalytics]);

  // Recipients list for Modal
  const modalRecipientsList = useMemo<RecipientItem[]>(() => {
    if (activeCampaign) {
      return activeCampaign.recipients;
    }
    const list: RecipientItem[] = [];
    students.forEach((student) => {
      if (student.emailLogs && student.emailLogs.length > 0) {
        const sortedLogs = [...student.emailLogs].sort(
          (a, b) => new Date(b.sentAt || 0).getTime() - new Date(a.sentAt || 0).getTime()
        );
        list.push({ student, log: sortedLogs[0] });
      }
    });
    return list;
  }, [activeCampaign, students]);

  const modalCounts = useMemo(() => {
    let opened = 0;
    let unopened = 0;
    let confirmed = 0;
    let declined = 0;
    let whatsapp = 0;

    modalRecipientsList.forEach(({ log }) => {
      if (log.openedAt || log.openCount > 0) opened++;
      else unopened++;

      if (log.clickedAction === "CONFIRM_YES") confirmed++;
      else if (log.clickedAction === "DECLINE_NO") declined++;
      else if (log.clickedAction === "JOIN_WHATSAPP") whatsapp++;
    });

    return { opened, unopened, confirmed, declined, whatsapp };
  }, [modalRecipientsList]);

  const filteredModalRecipients = useMemo(() => {
    return modalRecipientsList.filter(({ student, log }) => {
      if (campaignSearchQuery.trim()) {
        const q = campaignSearchQuery.toLowerCase().trim();
        const matchName = (student.name || "").toLowerCase().includes(q);
        const matchPhone = (student.phone || "").toLowerCase().includes(q);
        const matchEmail = (student.email || "").toLowerCase().includes(q);
        const matchReg = (student.registrationNumber || "").toLowerCase().includes(q);
        const matchUni = (student.university || "").toLowerCase().includes(q);
        if (!matchName && !matchPhone && !matchEmail && !matchReg && !matchUni) return false;
      }

      const isOpened = Boolean(log.openedAt || log.openCount > 0);
      if (campaignRecipientTab === "OPENED" && !isOpened) return false;
      if (campaignRecipientTab === "UNOPENED" && isOpened) return false;
      if (campaignRecipientTab === "CONFIRMED" && log.clickedAction !== "CONFIRM_YES") return false;
      if (campaignRecipientTab === "DECLINED" && log.clickedAction !== "DECLINE_NO") return false;
      if (campaignRecipientTab === "WHATSAPP" && log.clickedAction !== "JOIN_WHATSAPP") return false;

      return true;
    });
  }, [modalRecipientsList, campaignSearchQuery, campaignRecipientTab]);

  const availableCities = useMemo(() => {
    const set = new Set<string>();
    for (const s of students) {
      if (s.city && s.city.trim() && s.city !== "N/A") set.add(s.city.trim());
    }
    return Array.from(set).sort();
  }, [students]);

  const availableUniversities = useMemo(() => {
    const set = new Set<string>();
    for (const s of students) {
      if (s.university && s.university.trim() && s.university !== "N/A") set.add(s.university.trim());
    }
    return Array.from(set).sort();
  }, [students]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (search.trim()) count++;
    if (tickFilter !== "ALL") count++;
    if (selectionFilter !== "ALL") count++;
    if (photoFilter !== "ALL") count++;
    if (profileFilter !== "ALL") count++;
    if (statusFilter !== "ALL") count++;
    if (genderFilter !== "ALL") count++;
    if (heightFilter !== "ALL") count++;
    if (ageFilter !== "ALL") count++;
    if (weightFilter !== "ALL") count++;
    if (cityFilter !== "ALL") count++;
    if (universityFilter !== "ALL") count++;
    if (selectedEventIds.length > 0) count += selectedEventIds.length;
    if (eventFilterId !== "ALL") count++;
    if (selectedCampaignKey !== "ALL") count++;
    if (selectedEmailStatusFilter !== "ALL") count++;
    return count;
  }, [search, tickFilter, selectionFilter, photoFilter, profileFilter, statusFilter, genderFilter, heightFilter, ageFilter, weightFilter, cityFilter, universityFilter, selectedEventIds, eventFilterId, selectedCampaignKey, selectedEmailStatusFilter]);

  const handleResetFilters = () => {
    setSearch("");
    setTickFilter("ALL");
    setSelectionFilter("ALL");
    setPhotoFilter("ALL");
    setProfileFilter("ALL");
    setStatusFilter("ALL");
    setGenderFilter("ALL");
    setHeightFilter("ALL");
    setAgeFilter("ALL");
    setWeightFilter("ALL");
    setCityFilter("ALL");
    setUniversityFilter("ALL");
    setSelectedEventIds([]);
    setMultiEventMatchMode("COMMON_ATTENDED");
    setIsEventPickerOpen(false);
    setEventFilterId("ALL");
    setEventFilterMode("NOT_APPLIED");
    setSelectedCampaignKey("ALL");
    setSelectedEmailStatusFilter("ALL");
  };

  // Client-side reactive filtered students list
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      // Search
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const terms = q.split(/\s+/).filter(Boolean);
        const name = (s.name || "").toLowerCase();
        const reg = (s.registrationNumber || "").toLowerCase();
        const phone = (s.phone || "").toLowerCase();
        const cleanPhone = phone.replace(/\D/g, "");
        const email = (s.email || "").toLowerCase();
        const uni = (s.university || "").toLowerCase();
        const city = (s.city || "").toLowerCase();
        const course = (s.course || "").toLowerCase();
        const dynamicVals = (s.dynamicFields || [])
          .map((df: any) => String(df.value || "").toLowerCase())
          .join(" ");

        const matchesSearch = terms.every((term) => {
          const cleanTerm = term.replace(/\D/g, "");
          const matchesPhone = cleanTerm && cleanTerm.length >= 3 && cleanPhone.includes(cleanTerm);
          return (
            name.includes(term) ||
            reg.includes(term) ||
            phone.includes(term) ||
            matchesPhone ||
            email.includes(term) ||
            uni.includes(term) ||
            city.includes(term) ||
            course.includes(term) ||
            dynamicVals.includes(term)
          );
        });

        if (!matchesSearch) return false;
      }

      // Selection Status
      if (selectionFilter !== "ALL" && s.selectionStatus !== selectionFilter) {
        return false;
      }

      // Dynamic Multi-Event Selection & Intersection Filter (Common students across selected events)
      if (selectedEventIds.length > 0) {
        if (selectedEventIds.length === 1) {
          const evId = selectedEventIds[0];
          const hasAttended = didStudentAttendEvent(s, evId);
          const hasApplied = didStudentApplyEvent(s, evId);

          if (multiEventMatchMode === "COMMON_ATTENDED" || multiEventMatchMode === "ANY_ATTENDED") {
            if (!hasAttended) return false;
          } else if (multiEventMatchMode === "NOT_ATTENDED") {
            if (hasAttended) return false;
          } else if (multiEventMatchMode === "COMMON_APPLIED" || multiEventMatchMode === "ANY_APPLIED") {
            if (!hasApplied) return false;
          } else if (multiEventMatchMode === "NOT_APPLIED") {
            if (hasApplied) return false;
          }
        } else {
          // 2 or more selected events (Dynamic Intersection / Common candidates across all selected events)
          if (multiEventMatchMode === "COMMON_ATTENDED") {
            // Must have attended ALL selected events (came for both/all)
            const attendedAll = selectedEventIds.every((evId) => didStudentAttendEvent(s, evId));
            if (!attendedAll) return false;
          } else if (multiEventMatchMode === "COMMON_APPLIED") {
            // Must have applied for ALL selected events
            const appliedAll = selectedEventIds.every((evId) => didStudentApplyEvent(s, evId));
            if (!appliedAll) return false;
          } else if (multiEventMatchMode === "ANY_ATTENDED") {
            const attendedAny = selectedEventIds.some((evId) => didStudentAttendEvent(s, evId));
            if (!attendedAny) return false;
          } else if (multiEventMatchMode === "ANY_APPLIED") {
            const appliedAny = selectedEventIds.some((evId) => didStudentApplyEvent(s, evId));
            if (!appliedAny) return false;
          } else if (multiEventMatchMode === "NOT_ATTENDED") {
            const attendedAny = selectedEventIds.some((evId) => didStudentAttendEvent(s, evId));
            if (attendedAny) return false;
          } else if (multiEventMatchMode === "NOT_APPLIED") {
            const appliedAny = selectedEventIds.some((evId) => didStudentApplyEvent(s, evId));
            if (appliedAny) return false;
          }
        }
      }

      // Event Application Preset Filter (Frequency Count)
      if (eventFilterId !== "ALL" && selectedEventIds.length === 0) {
        const appCount = (s.applications || []).length;
        if (eventFilterId === "APPLIED_3_PLUS") {
          if (appCount < 3) return false;
        } else if (eventFilterId === "APPLIED_2_EXACT") {
          if (appCount !== 2) return false;
        } else if (eventFilterId === "APPLIED_1_EXACT") {
          if (appCount !== 1) return false;
        } else if (eventFilterId === "APPLIED_2_OR_MORE") {
          if (appCount < 2) return false;
        } else if (eventFilterId === "APPLIED_1_OR_MORE") {
          if (appCount < 1) return false;
        } else if (eventFilterId === "APPLIED_ZERO") {
          if (appCount !== 0) return false;
        }
      }

      // Campaign Filter
      if (selectedCampaignKey !== "ALL" && activeCampaign) {
        const isRecipient = activeCampaign.recipients.some((r: RecipientItem) => r.student.id === s.id);
        if (!isRecipient) return false;
      }

      // Email Delivery & Action Filter
      if (selectedEmailStatusFilter !== "ALL") {
        const relevantLogs = selectedCampaignKey !== "ALL" && activeCampaign
          ? (s.emailLogs || []).filter((l) => {
              if (activeCampaign.eventId && (l.eventId === activeCampaign.eventId || l.event?.id === activeCampaign.eventId)) return true;
              if (activeCampaign.templateName && l.templateName === activeCampaign.templateName) return true;
              if (l.subject === activeCampaign.subject) return true;
              return false;
            })
          : (s.emailLogs || []);

        if (selectedEmailStatusFilter === "SENT") {
          if (relevantLogs.length === 0) return false;
        } else if (selectedEmailStatusFilter === "OPENED") {
          const hasOpened = relevantLogs.some((l) => l.openedAt || l.openCount > 0);
          if (!hasOpened) return false;
        } else if (selectedEmailStatusFilter === "UNOPENED") {
          if (relevantLogs.length === 0) return false;
          const hasOpened = relevantLogs.some((l) => l.openedAt || l.openCount > 0);
          if (hasOpened) return false;
        } else if (selectedEmailStatusFilter === "CLICKED") {
          const hasClicked = relevantLogs.some((l) => l.clickedAt || l.clickCount > 0);
          if (!hasClicked) return false;
        } else if (selectedEmailStatusFilter === "CONFIRMED") {
          const hasConfirmed = relevantLogs.some((l) => l.clickedAction === "CONFIRM_YES");
          if (!hasConfirmed) return false;
        } else if (selectedEmailStatusFilter === "DECLINED") {
          const hasDeclined = relevantLogs.some((l) => l.clickedAction === "DECLINE_NO");
          if (!hasDeclined) return false;
        } else if (selectedEmailStatusFilter === "WHATSAPP") {
          const hasWa = relevantLogs.some((l) => l.clickedAction === "JOIN_WHATSAPP");
          if (!hasWa) return false;
        } else if (selectedEmailStatusFilter === "NOT_IN_WHATSAPP") {
          const hasWa = relevantLogs.some((l) => l.clickedAction === "JOIN_WHATSAPP");
          if (hasWa) return false;
        }
      }

      // Photos
      if (photoFilter === "WITH_PHOTOS" && !s.profilePhotoUrl && s.photos.length === 0) {
        return false;
      }
      if (photoFilter === "WITHOUT_PHOTOS" && (s.profilePhotoUrl || s.photos.length > 0)) {
        return false;
      }

      // Profile Completeness
      if (profileFilter === "100_READY") {
        if (s.completenessScore < 100 || s.selectionStatus !== "UNDER_REVIEW") return false;
      } else if (profileFilter === "COMPLETE") {
        if (s.completenessScore < 80) return false;
      } else if (profileFilter === "INCOMPLETE") {
        if (s.completenessScore >= 80) return false;
      }

      // Account Status
      if (statusFilter !== "ALL" && s.status !== statusFilter) {
        return false;
      }

      // Gender (supports "Female", "Girl", "Male", "Boy", etc.)
      if (!matchesGender(s.gender, genderFilter)) {
        return false;
      }

      // Height (supports 5'4", 5.4, 165cm, min height thresholds)
      if (!matchesHeight(s.height, heightFilter)) {
        return false;
      }

      // Age
      if (!matchesAge(s.age, ageFilter)) {
        return false;
      }

      // Weight
      if (!matchesWeight(s.weight, weightFilter)) {
        return false;
      }

      // City
      if (cityFilter !== "ALL" && (s.city || "").toLowerCase() !== cityFilter.toLowerCase()) {
        return false;
      }

      // University
      if (universityFilter !== "ALL" && (s.university || "").toLowerCase() !== universityFilter.toLowerCase()) {
        return false;
      }

      // Tick / Checkbox filter
      if (tickFilter === "TICKED" && !selectedStudentIds.includes(s.id)) {
        return false;
      }
      if (tickFilter === "NON_TICKED" && selectedStudentIds.includes(s.id)) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      // Tier 1: 100% completed profile pending review (UNDER_REVIEW) -> Top Priority
      // Tier 2: Already Approved / Selected candidates (SELECTED)
      // Tier 3: Less than 100% complete or other statuses (ON_HOLD, NOT_SELECTED, or <100% UNDER_REVIEW)
      const getTier = (s: Student) => {
        const status = s.selectionStatus || "UNDER_REVIEW";
        if (s.completenessScore >= 100 && status === "UNDER_REVIEW") return 1;
        if (status === "SELECTED") return 2;
        return 3;
      };

      const tierA = getTier(a);
      const tierB = getTier(b);
      if (tierA !== tierB) return tierA - tierB;

      // Within Tier 1: Newest registration first
      if (tierA === 1) {
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      }

      // Within Tier 2: Newest selected / registered first
      if (tierA === 2) {
        const timeA = new Date(a.selectedAt || a.createdAt || 0).getTime();
        const timeB = new Date(b.selectedAt || b.createdAt || 0).getTime();
        return timeB - timeA;
      }

      // Within Tier 3: Higher completenessScore first, then newest createdAt
      if (b.completenessScore !== a.completenessScore) {
        return b.completenessScore - a.completenessScore;
      }

      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
  }, [students, selectedStudentIds, tickFilter, search, selectionFilter, selectedEventIds, multiEventMatchMode, eventFilterId, eventFilterMode, selectedCampaignKey, selectedEmailStatusFilter, activeCampaign, photoFilter, profileFilter, statusFilter, genderFilter, heightFilter, ageFilter, weightFilter, cityFilter, universityFilter]);

  const tickedCount = useMemo(() => {
    const set = new Set(selectedStudentIds);
    return students.filter((s) => set.has(s.id)).length;
  }, [students, selectedStudentIds]);

  const nonTickedCount = useMemo(() => {
    return Math.max(0, students.length - tickedCount);
  }, [students.length, tickedCount]);

  const toggleSelectAll = () => {
    if (selectedStudentIds.length === filteredStudents.length) {
      setSelectedStudentIds([]);
    } else {
      setSelectedStudentIds(filteredStudents.map((s) => s.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6 text-slate-900 pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5">
          <Sparkles className="w-5 h-5 text-red-500" />
          <span className="text-sm font-semibold">{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
              Student Accounts & Photo Gallery
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">
              {students.length} Students
            </span>
          </div>
          <p className="text-slate-500 text-sm mt-1">
            Permanent student profiles, visual photo evaluation, 1-click selection, and custom profile attributes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              fetchStudents();
              fetchEvents();
            }}
            disabled={loading}
            className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-3.5 py-2 rounded-xl text-xs transition border border-slate-300 flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Data</span>
          </button>

          {/* View Switcher */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setActiveTab("gallery")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === "gallery" ? "bg-white text-red-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              Photo Gallery
            </button>
            <button
              onClick={() => setActiveTab("table")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === "table" ? "bg-white text-red-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <List className="w-4 h-4" />
              Table View
            </button>
            <button
              onClick={() => setActiveTab("fields")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === "fields" ? "bg-white text-red-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Sliders className="w-4 h-4" />
              Profile Fields
            </button>
          </div>
        </div>
      </div>

      {/* 100% Completed Profile & Pending Review Notification Banner */}
      {stats.pending100 > 0 && activeTab !== "fields" && (
        <div className="bg-gradient-to-r from-amber-50 via-orange-50/70 to-amber-50 border-2 border-amber-300 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-in fade-in">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex flex-col items-center justify-center font-black shadow-md shrink-0">
              <span className="text-xl leading-none">{stats.pending100}</span>
              <span className="text-[9px] uppercase font-extrabold tracking-tighter mt-0.5">READY</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold text-amber-950">
                  {stats.pending100} {stats.pending100 === 1 ? "Candidate is" : "Candidates are"} Pending for Review (100% Profile Complete)
                </h3>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200 text-amber-900 border border-amber-300">
                  ★ Prioritized at Top
                </span>
              </div>
              <p className="text-xs text-amber-800 mt-0.5">
                These candidates have completed 100% of their profiles (full photo, contact, college details) and are sorted at the top for priority evaluation.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
            <button
              onClick={() => {
                setSelectionFilter("UNDER_REVIEW");
                setProfileFilter("COMPLETE");
              }}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 active:scale-95 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Show 100% Complete Only</span>
            </button>
          </div>
        </div>
      )}

      {/* Metrics Banner */}
      {activeTab !== "fields" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <button
            type="button"
            onClick={() => setSelectionFilter("ALL")}
            className={`p-4 rounded-xl border text-left transition cursor-pointer shadow-sm ${
              selectionFilter === "ALL"
                ? "bg-slate-900 text-white border-slate-900 ring-2 ring-slate-900/20"
                : "bg-white border-slate-200 hover:border-slate-300"
            }`}
          >
            <span className={`text-xs font-semibold block uppercase ${selectionFilter === "ALL" ? "text-slate-300" : "text-slate-400"}`}>
              Total Candidates
            </span>
            <span className={`text-2xl font-extrabold mt-1 block ${selectionFilter === "ALL" ? "text-white" : "text-slate-900"}`}>
              {stats.total}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSelectionFilter("SELECTED")}
            className={`p-4 rounded-xl border text-left transition cursor-pointer shadow-sm ${
              selectionFilter === "SELECTED"
                ? "bg-emerald-600 text-white border-emerald-600 ring-2 ring-emerald-500/30"
                : "bg-emerald-50/50 border-emerald-200 hover:border-emerald-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold uppercase ${selectionFilter === "SELECTED" ? "text-emerald-100" : "text-emerald-700"}`}>
                Selected
              </span>
              <CheckCircle className={`w-4 h-4 ${selectionFilter === "SELECTED" ? "text-emerald-100" : "text-emerald-600"}`} />
            </div>
            <span className={`text-2xl font-extrabold mt-1 block ${selectionFilter === "SELECTED" ? "text-white" : "text-emerald-700"}`}>
              {stats.selected}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSelectionFilter("UNDER_REVIEW")}
            className={`p-4 rounded-xl border text-left transition cursor-pointer shadow-sm ${
              selectionFilter === "UNDER_REVIEW"
                ? "bg-amber-500 text-white border-amber-500 ring-2 ring-amber-400/30"
                : "bg-amber-50/50 border-amber-200 hover:border-amber-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold uppercase ${selectionFilter === "UNDER_REVIEW" ? "text-amber-100" : "text-amber-700"}`}>
                Under Review
              </span>
              <Clock className={`w-4 h-4 ${selectionFilter === "UNDER_REVIEW" ? "text-amber-100" : "text-amber-600"}`} />
            </div>
            <span className={`text-2xl font-extrabold mt-1 block ${selectionFilter === "UNDER_REVIEW" ? "text-white" : "text-amber-700"}`}>
              {stats.underReview}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSelectionFilter("ON_HOLD")}
            className={`p-4 rounded-xl border text-left transition cursor-pointer shadow-sm ${
              selectionFilter === "ON_HOLD"
                ? "bg-amber-700 text-white border-amber-700 ring-2 ring-amber-600/30"
                : "bg-amber-50 border-amber-300 hover:border-amber-400"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold uppercase ${selectionFilter === "ON_HOLD" ? "text-amber-100" : "text-amber-900 font-bold"}`}>
                On Hold (Absent)
              </span>
              <AlertCircle className={`w-4 h-4 ${selectionFilter === "ON_HOLD" ? "text-amber-100" : "text-amber-600"}`} />
            </div>
            <span className={`text-2xl font-extrabold mt-1 block ${selectionFilter === "ON_HOLD" ? "text-white" : "text-amber-900"}`}>
              {stats.onHold}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSelectionFilter("NOT_SELECTED")}
            className={`p-4 rounded-xl border text-left transition cursor-pointer shadow-sm ${
              selectionFilter === "NOT_SELECTED"
                ? "bg-rose-600 text-white border-rose-600 ring-2 ring-rose-500/30"
                : "bg-rose-50/50 border-rose-200 hover:border-rose-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold uppercase ${selectionFilter === "NOT_SELECTED" ? "text-rose-100" : "text-rose-700"}`}>
                Not Selected
              </span>
              <XCircle className={`w-4 h-4 ${selectionFilter === "NOT_SELECTED" ? "text-rose-100" : "text-rose-600"}`} />
            </div>
            <span className={`text-2xl font-extrabold mt-1 block ${selectionFilter === "NOT_SELECTED" ? "text-white" : "text-rose-700"}`}>
              {stats.notSelected}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setPhotoFilter(photoFilter === "WITH_PHOTOS" ? "ALL" : "WITH_PHOTOS")}
            className={`p-4 rounded-xl border text-left transition cursor-pointer shadow-sm ${
              photoFilter === "WITH_PHOTOS"
                ? "bg-indigo-600 text-white border-indigo-600 ring-2 ring-indigo-500/30"
                : "bg-indigo-50/50 border-indigo-200 hover:border-indigo-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold uppercase ${photoFilter === "WITH_PHOTOS" ? "text-indigo-100" : "text-indigo-700"}`}>
                With Photos
              </span>
              <Camera className={`w-4 h-4 ${photoFilter === "WITH_PHOTOS" ? "text-indigo-100" : "text-indigo-600"}`} />
            </div>
            <span className={`text-2xl font-extrabold mt-1 block ${photoFilter === "WITH_PHOTOS" ? "text-white" : "text-indigo-700"}`}>
              {stats.withPhotos}
            </span>
          </button>
        </div>
      )}

      {/* TOP EMAIL & ACTION ANALYTICS TRACKER */}
      {activeTab !== "fields" && emailAnalytics.totalEmailsSent > 0 && (
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700/80 rounded-2xl p-4 sm:p-5 text-white shadow-md space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-700/60">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>Candidate Email & Action Tracker</span>
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-extrabold">
                    Live Engagement
                  </span>
                  {selectedCampaignKey !== "ALL" && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold flex items-center gap-1">
                      <Check className="w-2.5 h-2.5" /> Filtered Batch
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400">
                  {activeEmailAnalytics.subtitle || "Real-time delivery, open rates, and button click actions for dispatched student emails."}
                </p>
              </div>
            </div>

            {/* Campaign Selector Dropdown & Recipient Breakdown Button */}
            <div className="flex items-center gap-2 flex-wrap self-start lg:self-auto">
              {campaignsList.length > 0 && (
                <div className="relative">
                  <select
                    value={selectedCampaignKey}
                    onChange={(e) => {
                      setSelectedCampaignKey(e.target.value);
                      setSelectedEmailStatusFilter("ALL");
                    }}
                    className="bg-slate-950 border border-slate-700 text-xs font-bold text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/30 max-w-[260px] sm:max-w-[340px] truncate cursor-pointer"
                    title="Filter metrics by specific email campaign or broadcast batch"
                  >
                    <option value="ALL">All Broadcasts & Notifications ({emailAnalytics.totalEmailsSent} emails)</option>
                    {campaignsList.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.title} — {c.recipientCount} sent ({c.openRate}% read)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setCampaignRecipientTab("ALL");
                  setCampaignSearchQuery("");
                  setIsCampaignDetailsModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition shadow-sm cursor-pointer whitespace-nowrap active:scale-95"
                title="View full searchable recipient breakdown with delivery times and button click actions"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Recipient Breakdown</span>
              </button>

              <div className="flex items-center gap-2 text-xs font-mono text-slate-300 bg-slate-950/60 px-3 py-1.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 font-sans">Open Rate:</span>
                <span className="font-extrabold text-emerald-400">{activeEmailAnalytics.openRate}%</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {/* 1. Emails Sent */}
            <div
              onClick={() => setSelectedEmailStatusFilter(selectedEmailStatusFilter === "SENT" ? "ALL" : "SENT")}
              className={`p-3 rounded-xl border transition cursor-pointer ${
                selectedEmailStatusFilter === "SENT"
                  ? "bg-slate-900 border-white ring-2 ring-white/30"
                  : "bg-slate-950/50 border-slate-800 hover:border-slate-700"
              }`}
              title="Click to filter candidate list by all who were sent emails"
            >
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="font-semibold uppercase text-[10px]">Emails Sent</span>
                <Mail className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <div className="text-xl font-black text-white">{activeEmailAnalytics.totalEmailsSent}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">To {activeEmailAnalytics.candidatesEmailedCount} candidates</div>
            </div>

            {/* 2. Opened / Read */}
            <div
              onClick={() => setSelectedEmailStatusFilter(selectedEmailStatusFilter === "OPENED" ? "ALL" : "OPENED")}
              className={`p-3 rounded-xl border transition cursor-pointer ${
                selectedEmailStatusFilter === "OPENED"
                  ? "bg-emerald-900/60 border-emerald-400 ring-2 ring-emerald-400/40 shadow-sm"
                  : "bg-emerald-950/30 border-emerald-900/50 hover:border-emerald-700/60"
              }`}
              title="Click to filter candidate list to those who have OPENED this email"
            >
              <div className="flex items-center justify-between text-emerald-400 mb-1">
                <span className="font-semibold uppercase text-[10px] flex items-center gap-1">
                  Opened / Read
                  {selectedEmailStatusFilter === "OPENED" && <Check className="w-3 h-3 text-emerald-300" />}
                </span>
                <Eye className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className="text-xl font-black text-emerald-300">{activeEmailAnalytics.openedEmailsCount}</div>
              <div className="text-[10px] text-emerald-400/80 mt-0.5">{activeEmailAnalytics.openRate}% candidate open rate</div>
            </div>

            {/* 3. Pending / Unopened */}
            <div
              onClick={() => setSelectedEmailStatusFilter(selectedEmailStatusFilter === "UNOPENED" ? "ALL" : "UNOPENED")}
              className={`p-3 rounded-xl border transition cursor-pointer ${
                selectedEmailStatusFilter === "UNOPENED"
                  ? "bg-amber-900/60 border-amber-400 ring-2 ring-amber-400/40 shadow-sm"
                  : "bg-amber-950/30 border-amber-900/50 hover:border-amber-700/60"
              }`}
              title="Click to filter candidate list to those who have NOT opened this email yet"
            >
              <div className="flex items-center justify-between text-amber-400 mb-1">
                <span className="font-semibold uppercase text-[10px] flex items-center gap-1">
                  Pending / Unopened
                  {selectedEmailStatusFilter === "UNOPENED" && <Check className="w-3 h-3 text-amber-300" />}
                </span>
                <Clock className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="text-xl font-black text-amber-300">{activeEmailAnalytics.unopenedEmailsCount}</div>
              <div className="text-[10px] text-amber-400/80 mt-0.5">Awaiting candidate open</div>
            </div>

            {/* 4. Button Actions Clicked */}
            <div
              onClick={() => setSelectedEmailStatusFilter(selectedEmailStatusFilter === "CLICKED" ? "ALL" : "CLICKED")}
              className={`p-3 rounded-xl border transition cursor-pointer ${
                selectedEmailStatusFilter === "CLICKED" || selectedEmailStatusFilter === "CONFIRMED" || selectedEmailStatusFilter === "DECLINED" || selectedEmailStatusFilter === "WHATSAPP"
                  ? "bg-blue-900/60 border-blue-400 ring-2 ring-blue-400/40 shadow-sm"
                  : "bg-blue-950/30 border-blue-900/50 hover:border-blue-700/60"
              }`}
              title="Click to filter candidates who clicked actionable buttons (YES / NO / WhatsApp)"
            >
              <div className="flex items-center justify-between text-blue-400 mb-1">
                <span className="font-semibold uppercase text-[10px] flex items-center gap-1">
                  Button Actions
                  {selectedEmailStatusFilter === "CLICKED" && <Check className="w-3 h-3 text-blue-300" />}
                </span>
                <MousePointerClick className="w-3.5 h-3.5 text-blue-400" />
              </div>
              <div className="text-xl font-black text-blue-300">
                {activeEmailAnalytics.clickedCount} <span className="text-xs font-normal text-slate-400">clicks</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-blue-300 mt-0.5 flex-wrap">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedEmailStatusFilter(selectedEmailStatusFilter === "CONFIRMED" ? "ALL" : "CONFIRMED");
                  }}
                  className={`px-1.5 py-0.2 rounded font-bold transition hover:bg-emerald-500/20 ${
                    selectedEmailStatusFilter === "CONFIRMED" ? "bg-emerald-500 text-white" : "text-emerald-400"
                  }`}
                  title="Filter Confirmed YES"
                >
                  ✓ {activeEmailAnalytics.confirmedCount} Yes
                </button>
                {activeEmailAnalytics.declinedCount > 0 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedEmailStatusFilter(selectedEmailStatusFilter === "DECLINED" ? "ALL" : "DECLINED");
                    }}
                    className={`px-1.5 py-0.2 rounded font-bold transition hover:bg-rose-500/20 ${
                      selectedEmailStatusFilter === "DECLINED" ? "bg-rose-500 text-white" : "text-rose-400"
                    }`}
                    title="Filter Declined NO"
                  >
                    ✗ {activeEmailAnalytics.declinedCount} No
                  </button>
                )}
                {activeEmailAnalytics.whatsappJoinedCount > 0 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedEmailStatusFilter(selectedEmailStatusFilter === "WHATSAPP" ? "ALL" : "WHATSAPP");
                    }}
                    className={`px-1.5 py-0.2 rounded font-bold transition hover:bg-emerald-500/20 ${
                      selectedEmailStatusFilter === "WHATSAPP" ? "bg-[#25D366] text-white" : "text-[#25D366]"
                    }`}
                    title="Filter WhatsApp Group Joined"
                  >
                    WA ({activeEmailAnalytics.whatsappJoinedCount})
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedEmailStatusFilter(selectedEmailStatusFilter === "NOT_IN_WHATSAPP" ? "ALL" : "NOT_IN_WHATSAPP");
                  }}
                  className={`px-1.5 py-0.2 rounded font-bold transition hover:bg-amber-500/20 text-[10.5px] ${
                    selectedEmailStatusFilter === "NOT_IN_WHATSAPP" ? "bg-amber-500 text-white" : "text-amber-400"
                  }`}
                  title="Filter registered students not yet in WhatsApp group"
                >
                  Pending WA ({Math.max(0, students.length - activeEmailAnalytics.whatsappJoinedCount)})
                </button>
              </div>
            </div>
          </div>

          {/* ACTIVE EMAIL FILTER INDICATOR BANNER */}
          {(selectedCampaignKey !== "ALL" || selectedEmailStatusFilter !== "ALL") && (
            <div className="bg-gradient-to-r from-blue-950/80 via-slate-900 to-blue-950/80 border border-blue-500/40 rounded-xl p-2.5 flex items-center justify-between gap-2 text-xs text-blue-200 animate-in fade-in">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-md bg-blue-500/30 text-blue-200 font-extrabold text-[10px] uppercase tracking-wider flex items-center gap-1">
                  <Activity className="w-3 h-3" />
                  <span>Email Filter Active</span>
                </span>
                <span>
                  Showing <strong>{filteredStudents.length}</strong> candidate{filteredStudents.length === 1 ? "" : "s"}
                  {selectedCampaignKey !== "ALL" && activeCampaign ? <> for <strong>&quot;{activeCampaign.title}&quot;</strong></> : null}
                  {selectedEmailStatusFilter !== "ALL" ? (
                    <>
                      {" "}who are{" "}
                      <strong className="underline underline-offset-2 text-white">
                        {selectedEmailStatusFilter === "OPENED"
                          ? "Opened / Read"
                          : selectedEmailStatusFilter === "UNOPENED"
                          ? "Pending / Unopened"
                          : selectedEmailStatusFilter === "CONFIRMED"
                          ? "Confirmed (YES)"
                          : selectedEmailStatusFilter === "DECLINED"
                          ? "Declined (NO)"
                          : selectedEmailStatusFilter === "WHATSAPP"
                          ? "Joined WhatsApp"
                          : selectedEmailStatusFilter === "NOT_IN_WHATSAPP"
                          ? "Pending WhatsApp Group Join"
                          : selectedEmailStatusFilter === "CLICKED"
                          ? "Clicked Actions"
                          : "Sent Emails"}
                      </strong>
                    </>
                  ) : null}.
                </span>
                {selectedEmailStatusFilter === "NOT_IN_WHATSAPP" && filteredStudents.length > 0 && (
                  <button
                    type="button"
                    onClick={() => openWhatsAppInviteModal(filteredStudents)}
                    className="ml-2 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow transition"
                    title="Send WhatsApp Invitation Email with Join and Share buttons to all pending students"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Invite All Pending WA ({filteredStudents.length})</span>
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedCampaignKey("ALL");
                  setSelectedEmailStatusFilter("ALL");
                }}
                className="text-blue-300 hover:text-white text-xs font-bold hover:underline cursor-pointer shrink-0"
              >
                Reset Email Filter ✕
              </button>
            </div>
          )}
        </div>
      )}

      {/* FILTER BAR */}
      {activeTab !== "fields" && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3.5">
          {/* Top Row: Search Bar & Create Template Action */}
          <div className="flex flex-col sm:flex-row gap-3 items-center w-full">
            <div className="relative flex-1 w-full min-w-0">
              <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search candidate name, roll no, phone, email, university, city, course..."
                className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition shadow-2xs"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-2.5 p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setTemplateModalOpen(true)}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-bold transition shadow-2xs whitespace-nowrap cursor-pointer active:scale-95 shrink-0 w-full sm:w-auto"
              title="Create or manage reusable email templates"
            >
              <FileText className="w-4 h-4 text-red-600" />
              <span>Create Template</span>
            </button>
          </div>

          {/* Quick Filter Buttons */}
          <div className="flex flex-wrap gap-2 w-full items-center pt-2 border-t border-slate-100">
              {/* Gender Filter */}
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className={`text-xs font-bold rounded-xl px-3 py-2 border transition ${
                  genderFilter !== "ALL"
                    ? "bg-purple-50 text-purple-700 border-purple-300 ring-2 ring-purple-500/20"
                    : "bg-slate-50 text-slate-700 border-slate-200 focus:border-red-600"
                }`}
              >
                <option value="ALL">All Genders</option>
                <option value="MALE">Boys Only (Male)</option>
                <option value="FEMALE">Girls Only (Female)</option>
                <option value="OTHER">Other</option>
              </select>

              {/* DYNAMIC MULTI-EVENT COMPARATOR SELECTOR POPOVER */}
              <div className="relative" ref={eventPickerRef}>
                <button
                  type="button"
                  onClick={() => setIsEventPickerOpen((prev) => !prev)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                    selectedEventIds.length > 0
                      ? "bg-amber-50 text-amber-900 border-amber-300 ring-2 ring-amber-500/20 shadow-xs"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                  }`}
                  title="Select multiple events to find common students, or select 1 event to see attendees"
                >
                  <CalendarDays className={`w-3.5 h-3.5 ${selectedEventIds.length > 0 ? "text-amber-600" : "text-slate-500"}`} />
                  <span className="max-w-[170px] truncate">
                    {selectedEventIds.length === 0
                      ? "Select Events to Compare"
                      : selectedEventIds.length === 1
                      ? `${eventsList.find((e) => e.id === selectedEventIds[0])?.name || "1 Event Selected"}`
                      : `🔥 ${selectedEventIds.length} Events (Common Candidates)`}
                  </span>
                  {selectedEventIds.length > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-amber-200 text-amber-900">
                      {selectedEventIds.length}
                    </span>
                  )}
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isEventPickerOpen ? "rotate-180" : ""}`} />
                </button>

                {/* Popover Dropdown Panel */}
                {isEventPickerOpen && (
                  <div className="absolute left-0 lg:right-0 lg:left-auto mt-2 w-[320px] sm:w-[380px] bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 p-3.5 space-y-3 animate-in fade-in zoom-in-95">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <div>
                        <h4 className="text-xs font-black text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-amber-600" />
                          Compare Events ({selectedEventIds.length}/{eventsList.length})
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          Select 2+ events for common students, or 1 event for attendees.
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedEventIds(eventsList.map((e) => e.id))}
                          className="text-[11px] font-bold text-blue-600 hover:text-blue-800 hover:underline px-1.5 py-0.5 cursor-pointer"
                        >
                          All
                        </button>
                        <span className="text-slate-300">|</span>
                        <button
                          type="button"
                          onClick={() => setSelectedEventIds([])}
                          className="text-[11px] font-bold text-slate-500 hover:text-slate-700 hover:underline px-1.5 py-0.5 cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    {/* Search across events if multiple */}
                    {eventsList.length > 3 && (
                      <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={eventPickerSearch}
                          onChange={(e) => setEventPickerSearch(e.target.value)}
                          placeholder="Search events..."
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    )}

                    {/* Events Checklist */}
                    <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                      {eventsList
                        .filter((ev) => {
                          if (!eventPickerSearch.trim()) return true;
                          const q = eventPickerSearch.toLowerCase().trim();
                          return (ev.name || "").toLowerCase().includes(q) || (ev.date || "").toLowerCase().includes(q);
                        })
                        .map((ev) => {
                          const isChecked = selectedEventIds.includes(ev.id);
                          const appCount = students.filter((s) => (s.applications || []).some((a: any) => a.eventId === ev.id)).length;
                          const attCount = students.filter((s) => didStudentAttendEvent(s, ev.id)).length;

                          return (
                            <label
                              key={ev.id}
                              className={`flex items-start gap-2.5 p-2 rounded-xl border transition cursor-pointer ${
                                isChecked
                                  ? "bg-amber-50/90 border-amber-300 shadow-xs ring-1 ring-amber-400/30"
                                  : "bg-slate-50/60 hover:bg-slate-100 border-slate-100"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleEventSelection(ev.id)}
                                className="mt-0.5 rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-xs font-bold text-slate-900 truncate block">
                                    {ev.name}
                                  </span>
                                  {ev.date && (
                                    <span className="text-[10px] font-semibold text-slate-500 shrink-0 bg-white px-1.5 py-0.2 rounded border border-slate-200">
                                      {new Date(ev.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 mt-1 text-[10px]">
                                  <span className="font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/60">
                                    ✓ {attCount} Attended
                                  </span>
                                  <span className="font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200/60">
                                    📝 {appCount} Applied
                                  </span>
                                </div>
                              </div>
                            </label>
                          );
                        })}
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-600">
                        {selectedEventIds.length === 0
                          ? "No event chosen"
                          : selectedEventIds.length === 1
                          ? "1 event active"
                          : `${selectedEventIds.length} events comparing`}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsEventPickerOpen(false)}
                        className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                      >
                        Apply Filter
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* SINGLE EVENT ATTENDANCE / APPLICATION TOGGLES */}
              {selectedEventIds.length === 1 && (
                <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setMultiEventMatchMode("COMMON_ATTENDED")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 cursor-pointer ${
                      multiEventMatchMode === "COMMON_ATTENDED" || multiEventMatchMode === "ANY_ATTENDED"
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                    title="Show students who attended (came for) this event"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Attended ({selectedEventsStats.commonAttended})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMultiEventMatchMode("NOT_ATTENDED")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 cursor-pointer ${
                      multiEventMatchMode === "NOT_ATTENDED"
                        ? "bg-rose-600 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                    title="Show students who did NOT attend this event"
                  >
                    <XCircle className="w-3 h-3" />
                    <span>Not Attended ({selectedEventsStats.notAttended})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMultiEventMatchMode("COMMON_APPLIED")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 cursor-pointer ${
                      multiEventMatchMode === "COMMON_APPLIED" || multiEventMatchMode === "ANY_APPLIED"
                        ? "bg-blue-600 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                    title="Show students who applied for this event"
                  >
                    <FileText className="w-3 h-3" />
                    <span>Applied ({selectedEventsStats.commonApplied})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedEventIds([])}
                    className="p-1 text-slate-400 hover:text-red-600 transition cursor-pointer"
                    title="Clear event selection"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* MULTI-EVENT COMMON STUDENTS COMPARISON TOGGLES */}
              {selectedEventIds.length >= 2 && (
                <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 shadow-2xs flex-wrap gap-0.5">
                  <button
                    type="button"
                    onClick={() => setMultiEventMatchMode("COMMON_ATTENDED")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 cursor-pointer ${
                      multiEventMatchMode === "COMMON_ATTENDED"
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                    title="Show common students who came for (attended) ALL selected events"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Common: Came for Both ({selectedEventsStats.commonAttended})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMultiEventMatchMode("COMMON_APPLIED")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 cursor-pointer ${
                      multiEventMatchMode === "COMMON_APPLIED"
                        ? "bg-blue-600 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                    title="Show common students who applied for ALL selected events"
                  >
                    <Users className="w-3 h-3" />
                    <span>Common: Applied for Both ({selectedEventsStats.commonApplied})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMultiEventMatchMode("ANY_ATTENDED")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 cursor-pointer ${
                      multiEventMatchMode === "ANY_ATTENDED"
                        ? "bg-purple-600 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                    title="Show students who attended at least one of these events"
                  >
                    <span>Attended Any ({selectedEventsStats.anyAttended})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedEventIds([])}
                    className="p-1 text-slate-400 hover:text-red-600 transition cursor-pointer"
                    title="Clear all selected events"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Height Filter */}
              <select
                value={heightFilter}
                onChange={(e) => setHeightFilter(e.target.value)}
                className={`text-xs font-bold rounded-xl px-3 py-2 border transition ${
                  heightFilter !== "ALL"
                    ? "bg-blue-50 text-blue-700 border-blue-300 ring-2 ring-blue-500/20"
                    : "bg-slate-50 text-slate-700 border-slate-200 focus:border-red-600"
                }`}
              >
                <option value="ALL">All Heights</option>
                <option value="5_0">≥ 5&apos;0&quot; (152 cm+)</option>
                <option value="5_2">≥ 5&apos;2&quot; (157 cm+)</option>
                <option value="5_3">≥ 5&apos;3&quot; (160 cm+)</option>
                <option value="5_4">≥ 5&apos;4&quot; (162 cm+)</option>
                <option value="5_5">≥ 5&apos;5&quot; (165 cm+)</option>
                <option value="5_6">≥ 5&apos;6&quot; (167 cm+)</option>
                <option value="5_8">≥ 5&apos;8&quot; (172 cm+)</option>
                <option value="5_10">≥ 5&apos;10&quot; (178 cm+)</option>
                <option value="6_0">≥ 6&apos;0&quot; (183 cm+)</option>
              </select>

              {/* Selection Status */}
              <select
                value={selectionFilter}
                onChange={(e) => setSelectionFilter(e.target.value)}
                className={`text-xs font-semibold rounded-xl px-3 py-2 border transition focus:outline-none focus:border-red-600 ${
                  selectionFilter === "ON_HOLD"
                    ? "bg-amber-50 text-amber-900 border-amber-300 ring-2 ring-amber-500/20 font-bold"
                    : "bg-slate-50 border-slate-200 text-slate-700"
                }`}
              >
                <option value="ALL">All Selection Statuses</option>
                <option value="SELECTED">Selected Only</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="ON_HOLD">⏸ On Hold (Absent / Restricted)</option>
                <option value="NOT_SELECTED">Not Selected</option>
              </select>

              {/* More Filters Toggle Button */}
              <button
                type="button"
                onClick={() => setShowMoreFilters(!showMoreFilters)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                  showMoreFilters || activeFilterCount > 0
                    ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                    : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}</span>
              </button>

              {/* Reset All Filters Button */}
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-2.5 py-2 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition cursor-pointer"
                  title="Clear all active filters"
                >
                  Reset
                </button>
              )}
            </div>

          {/* DYNAMIC MULTI-EVENT COMPARISON ACTIVE FILTER SUMMARY BANNER */}
          {selectedEventIds.length > 0 && (
            <div className="bg-gradient-to-r from-amber-50 via-orange-50/60 to-amber-50 border border-amber-300/80 rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950 shadow-xs animate-in fade-in">
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md bg-amber-200 text-amber-900 font-extrabold text-[11px] uppercase tracking-wider flex items-center gap-1">
                    {selectedEventIds.length >= 2 ? (
                      <>
                        <Sparkles className="w-3 h-3 text-amber-900" />
                        <span>Common Students Comparison ({selectedEventIds.length} Events)</span>
                      </>
                    ) : (
                      <>
                        <CalendarDays className="w-3 h-3 text-amber-900" />
                        <span>Single Event Filter</span>
                      </>
                    )}
                  </span>
                  <span className="font-medium">
                    Showing <strong>{filteredStudents.length}</strong> {selectedEventIds.length >= 2 ? "common " : ""}candidate{filteredStudents.length === 1 ? "" : "s"}
                    {genderFilter !== "ALL" ? ` (${genderFilter === "MALE" ? "Male Only" : genderFilter === "FEMALE" ? "Female Only" : genderFilter})` : ""}{" "}
                    {selectedEventIds.length === 1 ? (
                      <>
                        who <strong>
                          {multiEventMatchMode === "COMMON_ATTENDED" || multiEventMatchMode === "ANY_ATTENDED"
                            ? "attended (came for)"
                            : multiEventMatchMode === "NOT_ATTENDED"
                            ? "did NOT attend"
                            : multiEventMatchMode === "COMMON_APPLIED" || multiEventMatchMode === "ANY_APPLIED"
                            ? "applied for"
                            : "did NOT apply for"}
                        </strong>:
                      </>
                    ) : (
                      <>
                        who <strong>
                          {multiEventMatchMode === "COMMON_ATTENDED"
                            ? `came (attended) for ALL ${selectedEventIds.length} selected events`
                            : multiEventMatchMode === "COMMON_APPLIED"
                            ? `applied for ALL ${selectedEventIds.length} selected events`
                            : multiEventMatchMode === "ANY_ATTENDED"
                            ? "attended at least one of these events"
                            : "applied for at least one of these events"}
                        </strong>:
                      </>
                    )}
                  </span>
                </div>

                {/* Selected Events Tag Chips */}
                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                  {selectedEventIds.map((id) => {
                    const ev = eventsList.find((e) => e.id === id);
                    return (
                      <span
                        key={id}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-white/95 border border-amber-300 text-[11px] font-bold text-slate-800 shadow-2xs"
                      >
                        <span>{ev?.name || "Event"}</span>
                        {ev?.date && (
                          <span className="text-[10px] text-slate-500 font-normal">
                            ({new Date(ev.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })})
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleEventSelection(id)}
                          className="text-slate-400 hover:text-red-600 transition ml-0.5 cursor-pointer"
                          title="Remove event from comparison"
                        >
                          ✕
                        </button>
                      </span>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedEventIds([]);
                  setMultiEventMatchMode("COMMON_ATTENDED");
                }}
                className="text-red-600 hover:text-red-800 text-xs font-extrabold hover:underline cursor-pointer shrink-0 self-end sm:self-auto"
              >
                Clear Comparison ✕
              </button>
            </div>
          )}

          {/* EXPANDABLE ADVANCED FILTERS PANEL */}
          {showMoreFilters && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 animate-in fade-in slide-in-from-top-2">
              {/* City Filter */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">City</label>
                <select
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-xs font-medium rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-red-600 truncate"
                >
                  <option value="ALL">All Cities</option>
                  {availableCities.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* University Filter */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">University / College</label>
                <select
                  value={universityFilter}
                  onChange={(e) => setUniversityFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-xs font-medium rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-red-600 truncate"
                >
                  <option value="ALL">All Universities</option>
                  {availableUniversities.map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>

              {/* Age Range */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Age Range</label>
                <select
                  value={ageFilter}
                  onChange={(e) => setAgeFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-xs font-medium rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-red-600"
                >
                  <option value="ALL">All Ages</option>
                  <option value="18_20">18 - 20 years</option>
                  <option value="21_23">21 - 23 years</option>
                  <option value="24_26">24 - 26 years</option>
                  <option value="27_PLUS">27+ years</option>
                </select>
              </div>

              {/* Weight Range */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Weight Range</label>
                <select
                  value={weightFilter}
                  onChange={(e) => setWeightFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-xs font-medium rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-red-600"
                >
                  <option value="ALL">All Weights</option>
                  <option value="UNDER_50">&lt; 50 kg</option>
                  <option value="50_60">50 - 60 kg</option>
                  <option value="60_70">60 - 70 kg</option>
                  <option value="70_PLUS">70+ kg</option>
                </select>
              </div>

              {/* Photos */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Profile Photo</label>
                <select
                  value={photoFilter}
                  onChange={(e) => setPhotoFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-xs font-medium rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-red-600"
                >
                  <option value="ALL">All Photos</option>
                  <option value="WITH_PHOTOS">With Photos Only</option>
                  <option value="WITHOUT_PHOTOS">Without Photos</option>
                </select>
              </div>

              {/* Profile Completeness */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Completeness</label>
                <select
                  value={profileFilter}
                  onChange={(e) => setProfileFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-xs font-medium rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-red-600"
                >
                  <option value="ALL">All Profiles</option>
                  <option value="100_READY">100% Ready (Review)</option>
                  <option value="COMPLETE">≥ 80% Complete</option>
                  <option value="INCOMPLETE">&lt; 80% Incomplete</option>
                </select>
              </div>
            </div>
          )}

          {/* Bulk Selection Bar */}
          {selectedStudentIds.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 animate-in fade-in">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-red-800 bg-red-200 px-2.5 py-1 rounded-full">
                  {selectedStudentIds.length} Selected
                </span>
                <button
                  onClick={toggleSelectAll}
                  className="text-xs font-semibold text-red-700 hover:underline"
                >
                  {selectedStudentIds.length === students.length ? "Deselect All" : "Select All"}
                </button>
                <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer ml-4">
                  <input
                    type="checkbox"
                    checked={sendEmailToggle}
                    onChange={(e) => setSendEmailToggle(e.target.checked)}
                    className="accent-red-600 rounded"
                  />
                  Send notification emails on status change
                </label>
              </div>

              <div className="flex items-center gap-2">
                <button
                  disabled={actionLoading === "bulk"}
                  onClick={() => openWhatsAppInviteModal(students.filter((s) => selectedStudentIds.includes(s.id)))}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition shadow-sm disabled:opacity-50"
                  title="Send WhatsApp Group Invitation Email with Join and Share buttons to selected students"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  WhatsApp Invite ({selectedStudentIds.length})
                </button>
                <button
                  disabled={actionLoading === "bulk"}
                  onClick={() => openCustomEmailModal(students.filter((s) => selectedStudentIds.includes(s.id)))}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition shadow-sm disabled:opacity-50"
                  title="Send invitation or custom broadcast email with dynamic tags to selected students"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Send Email / Invitation ({selectedStudentIds.length})
                </button>
                <button
                  disabled={actionLoading === "bulk"}
                  onClick={() => handleBulkSelection("SELECTED")}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition shadow-sm disabled:opacity-50"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  Mark Selected ({selectedStudentIds.length})
                </button>
                <button
                  disabled={actionLoading === "bulk"}
                  onClick={() => handleBulkSelection("NOT_SELECTED")}
                  className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition shadow-sm disabled:opacity-50"
                >
                  <UserX className="w-3.5 h-3.5" />
                  Mark Not Selected ({selectedStudentIds.length})
                </button>
                <button
                  disabled={actionLoading === "bulk"}
                  onClick={() => handleBulkSelection("UNDER_REVIEW")}
                  className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition shadow-sm disabled:opacity-50"
                  title="Remove hold and restore selected candidates to Under Review"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Remove Hold / Under Review ({selectedStudentIds.length})
                </button>
                <button
                  disabled={actionLoading === "bulk"}
                  onClick={() => handleBulkSelection("ON_HOLD")}
                  className="bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition shadow-sm disabled:opacity-50"
                  title="Put selected candidates on hold"
                >
                  <Clock className="w-3.5 h-3.5" />
                  Mark On Hold ({selectedStudentIds.length})
                </button>
                <button
                  disabled={actionLoading === "bulk"}
                  onClick={handleBulkDeleteStudents}
                  className="bg-red-700 hover:bg-red-800 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition shadow-sm disabled:opacity-50"
                  title="Permanently delete selected student accounts"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete ({selectedStudentIds.length})
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* TAB 1: VISUAL PHOTO GALLERY VIEW */}
      {/* ---------------------------------------------------- */}
      {activeTab === "gallery" && (
        <>
          {/* Tick Quick Filter Strip */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
              <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1.5 shrink-0 mr-1">
                <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                <span>Tick Filter:</span>
              </span>

              <button
                type="button"
                onClick={() => setTickFilter("ALL")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer active:scale-95 border ${
                  tickFilter === "ALL"
                    ? "bg-slate-900 text-white border-slate-900 shadow-sm font-extrabold"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <span>All Students</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  tickFilter === "ALL" ? "bg-white/25 text-white" : "bg-slate-200 text-slate-700"
                }`}>
                  {students.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTickFilter("TICKED")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer active:scale-95 border ${
                  tickFilter === "TICKED"
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-sm font-extrabold"
                    : "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                }`}
                title="Show only students marked with tick"
              >
                <Check className={`w-3.5 h-3.5 stroke-[3.5] ${tickFilter === "TICKED" ? "text-white" : "text-emerald-600"}`} />
                <span>Ticked Members</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  tickFilter === "TICKED" ? "bg-white/20 text-white" : "bg-emerald-200 text-emerald-900"
                }`}>
                  {tickedCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTickFilter("NON_TICKED")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer active:scale-95 border ${
                  tickFilter === "NON_TICKED"
                    ? "bg-slate-800 text-white border-slate-800 shadow-sm font-extrabold"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
                title="Show only students who are not ticked yet"
              >
                <Square className={`w-3 h-3 ${tickFilter === "NON_TICKED" ? "text-white" : "text-slate-400"}`} />
                <span>Non-Ticked Members</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  tickFilter === "NON_TICKED" ? "bg-white/25 text-white" : "bg-slate-200 text-slate-700"
                }`}>
                  {nonTickedCount}
                </span>
              </button>

              {selectedStudentIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedStudentIds([])}
                  className="text-[11px] font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-lg border border-red-200 transition cursor-pointer flex items-center gap-1 active:scale-95 shrink-0"
                  title="Clear all ticked marks"
                >
                  <X className="w-3 h-3" />
                  <span>Clear Ticks ({selectedStudentIds.length})</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0 text-xs text-slate-500 font-semibold self-end sm:self-auto">
              <span>Showing <strong className="text-slate-900 font-bold">{filteredStudents.length}</strong> of {students.length} students</span>
            </div>
          </div>
          {loading ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-red-600 border-t-transparent mb-3"></div>
              <p className="text-sm font-semibold text-slate-500">Loading student photo gallery...</p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
              <Camera className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-800">No student profiles match your filters</h3>
              <p className="text-sm text-slate-500 mt-1">Try adjusting your gender, height, search, or status criteria.</p>
              {activeFilterCount > 0 && (
                <button
                  onClick={handleResetFilters}
                  className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                >
                  Reset All Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredStudents.map((student) => {
                const isSelected = selectedStudentIds.includes(student.id);
                return (
                  <div
                    key={student.id}
                    className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md ${
                      isSelected
                        ? "border-emerald-500 ring-2 ring-emerald-500/25 bg-emerald-50/10 shadow-sm"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {/* Top Image Section */}
                    <div
                      onClick={() => {
                        if (student.profilePhotoUrl) {
                          setLightboxPhoto(student.profilePhotoUrl);
                        } else {
                          openInspectStudent(student);
                        }
                      }}
                      className="relative aspect-4/3 w-full bg-slate-100 overflow-hidden group cursor-pointer"
                      title={student.profilePhotoUrl ? "Click to view enlarged photo" : "Click to view profile"}
                    >
                      {student.profilePhotoUrl ? (
                        <>
                          <img
                            src={student.profilePhotoUrl}
                            alt={student.name}
                            onError={(e) => {
                              (e.currentTarget as HTMLElement).style.display = "none";
                              const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                              if (fallback) fallback.style.display = "flex";
                            }}
                            className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="hidden w-full h-full flex-col items-center justify-center bg-slate-100 text-slate-400">
                            <Camera className="w-10 h-10 stroke-1 mb-1" />
                            <span className="text-xs font-semibold">Photo Unavailable</span>
                          </div>

                          {/* Hover Overlay with View Prompt */}
                          <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                            <span className="bg-black/75 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg border border-white/20">
                              <Eye className="w-3.5 h-3.5" /> View Photo
                            </span>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-400">
                          <Camera className="w-10 h-10 stroke-1 mb-1" />
                          <span className="text-xs font-semibold">No Photo Uploaded</span>
                        </div>
                      )}

                      {/* Checkbox Overlay for Marking Tick */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelectOne(student.id);
                        }}
                        aria-label={isSelected ? "Untick candidate" : "Tick candidate"}
                        title={isSelected ? "Ticked (Click to untick)" : "Click to mark tick"}
                        className={`absolute top-3 left-3 z-10 w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-150 cursor-pointer shadow-md active:scale-90 touch-manipulation group/chk ${
                          isSelected
                            ? "bg-emerald-600 text-white border-2 border-emerald-400 ring-2 ring-emerald-500/40"
                            : "bg-white/95 hover:bg-white text-slate-400 border-2 border-slate-300 hover:border-emerald-500 backdrop-blur-xs"
                        }`}
                      >
                        {isSelected ? (
                          <Check className="w-4 h-4 text-white stroke-[3.5] animate-in zoom-in-75 duration-100" />
                        ) : (
                          <Check className="w-3.5 h-3.5 text-slate-300 group-hover/chk:text-emerald-500 opacity-0 group-hover/chk:opacity-100 transition-opacity stroke-[3]" />
                        )}
                      </button>

                      {/* Selection Status Badge */}
                      <div className="absolute top-3 right-3 z-10">
                        {student.selectionStatus === "SELECTED" && (
                          <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-500 text-white shadow-md flex items-center gap-1">
                            <Check className="w-3 h-3 stroke-3" /> Selected
                          </span>
                        )}
                        {student.selectionStatus === "ON_HOLD" && (
                          <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-600 text-white shadow-md flex items-center gap-1">
                            <Clock className="w-3 h-3" /> On Hold
                          </span>
                        )}
                        {student.selectionStatus === "UNDER_REVIEW" && (
                          student.completenessScore >= 100 ? (
                            <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-500 text-white shadow-md flex items-center gap-1 ring-2 ring-amber-300">
                              <Sparkles className="w-3 h-3 text-amber-100" /> 100% Ready
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500 text-white shadow-md flex items-center gap-1">
                              <Clock className="w-3 h-3" /> Review
                            </span>
                          )
                        )}
                        {student.selectionStatus === "NOT_SELECTED" && (
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500 text-white shadow-md flex items-center gap-1">
                            <X className="w-3 h-3 stroke-3" /> Not Selected
                          </span>
                        )}
                      </div>

                      {/* Multiple Photos Indicator */}
                      {student.photos.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openInspectStudent(student);
                          }}
                          className="absolute bottom-2 right-2 bg-black/70 hover:bg-black/90 backdrop-blur-md text-white px-2 py-0.5 rounded text-[11px] font-bold flex items-center gap-1 transition shadow"
                          title={`View all ${student.photos.length} photos in full profile`}
                        >
                          <Camera className="w-3 h-3" />
                          +{student.photos.length} Photos
                        </button>
                      )}
                    </div>

                    {/* Body Details */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-slate-900 text-base leading-tight hover:text-red-600 transition cursor-pointer" onClick={() => openInspectStudent(student)}>
                            {student.name}
                          </h3>
                          {student.status === "blocked" && (
                            <span title="Blocked" className="text-rose-500">
                              <ShieldAlert className="w-4 h-4" />
                            </span>
                          )}
                        </div>

                        <div className="mt-1 flex items-center gap-1 text-xs text-slate-500 font-medium">
                          <span className="font-bold text-slate-700 uppercase">{student.registrationNumber || "NO REG"}</span>
                          {student.gender && <span>• {student.gender}</span>}
                          {student.height && <span>• {student.height}</span>}
                        </div>

                        <div className="mt-2 space-y-1 text-xs text-slate-600">
                          {student.university && (
                            <div className="flex items-center gap-1.5 truncate">
                              <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="truncate">{student.university}</span>
                            </div>
                          )}
                          {student.city && (
                            <div className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{student.city}</span>
                            </div>
                          )}
                          {student.phone ? (
                            <div className="mt-2 flex items-center gap-1.5">
                              <a
                                href={`tel:${student.phone}`}
                                className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-extrabold text-xs py-2 px-3 rounded-xl shadow-xs transition"
                                title="Click to call student directly"
                              >
                                <Phone className="w-3.5 h-3.5" />
                                <span>Call: {student.phone}</span>
                              </a>
                              <a
                                href={`https://wa.me/91${student.phone.replace(/\D/g, "")}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#128C7E] font-bold p-2 rounded-xl border border-[#25D366]/30 transition"
                                title="Open WhatsApp Chat"
                              >
                                <MessageSquare className="w-3.5 h-3.5 text-[#25D366]" />
                              </a>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-slate-400 text-xs mt-1">
                              <Phone className="w-3.5 h-3.5 shrink-0" />
                              <span>No Phone Number</span>
                            </div>
                          )}
                        </div>

                        {/* Reliability Quick Stats (Attended vs No-Show) */}
                        <div
                          onClick={() => openInspectStudent(student)}
                          className="mt-2 flex items-center justify-between text-[11px] bg-slate-50 border border-slate-200/80 p-1.5 rounded-lg cursor-pointer hover:bg-slate-100 transition"
                          title="Click to view full event attendance history"
                        >
                          <div className="flex items-center gap-1 font-bold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{student.attendedCount} Attended</span>
                          </div>
                          {(student.noShowCount || 0) > 0 ? (
                            <div className="flex items-center gap-1 font-extrabold text-rose-700 bg-rose-100 border border-rose-300 px-1.5 py-0.5 rounded text-[10px]">
                              <AlertCircle className="w-3 h-3 text-rose-600" />
                              <span>{student.noShowCount} No-Show</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[10.5px]">
                              {student.appliedCount} applied
                            </span>
                          )}
                        </div>

                        {/* Admin remarks preview snippet if present */}
                        {student.adminRemarks && (
                          <div
                            onClick={() => openInspectStudent(student)}
                            className="mt-2 text-[11px] bg-amber-50/90 border border-amber-200 text-amber-900 px-2 py-1 rounded-lg flex items-start gap-1 cursor-pointer hover:bg-amber-100 transition"
                            title="Click to view or edit remarks"
                          >
                            <span className="font-bold shrink-0">📝 Note:</span>
                            <span className="truncate">{student.adminRemarks}</span>
                          </div>
                        )}

                        {/* Email Communication & Engagement Summary */}
                        <div
                          onClick={() => openInspectStudent(student)}
                          className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] cursor-pointer hover:bg-slate-50 p-1.5 rounded-lg transition"
                          title="Click to view full email communication, open tracking, and button clicks"
                        >
                          <div className="flex items-center gap-1 text-slate-500 font-semibold">
                            <Mail className="w-3 h-3 text-slate-400" />
                            <span>Emails:</span>
                          </div>
                          {student.emailLogs && student.emailLogs.length > 0 ? (
                            <div className="flex items-center gap-1.5 flex-wrap justify-end">
                              <span className="font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">
                                {student.emailLogs.length} Sent
                              </span>
                              {student.emailLogs.some((l) => l.openedAt || l.openCount > 0) ? (
                                <span className="font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded text-[10px] flex items-center gap-0.5">
                                  <Eye className="w-2.5 h-2.5" /> Opened
                                </span>
                              ) : (
                                <span className="font-medium text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded text-[10px]">
                                  Unopened
                                </span>
                              )}
                              {student.emailLogs.some((l) => l.clickedAt || l.clickCount > 0) && (
                                <span className="font-extrabold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded text-[10px] flex items-center gap-0.5">
                                  <MousePointerClick className="w-2.5 h-2.5" />
                                  {student.emailLogs.find((l) => l.clickedAction === "CONFIRM_YES")
                                    ? "YES"
                                    : student.emailLogs.find((l) => l.clickedAction === "DECLINE_NO")
                                    ? "NO"
                                    : "Clicked"}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[10px] italic">0 Sent</span>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                        {/* 1-Click Select / Hold / Deselect */}
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            disabled={actionLoading === student.id}
                            onClick={() => handleUpdateSelection(student.id, "SELECTED")}
                            className={`py-1.5 rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 ${
                              student.selectionStatus === "SELECTED"
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                            }`}
                            title="Approve & Select Candidate (Lifts hold)"
                          >
                            <Check className="w-3 h-3" />
                            {student.selectionStatus === "SELECTED" ? "Selected" : "Select"}
                          </button>

                          <button
                            disabled={actionLoading === student.id}
                            onClick={() =>
                              handleUpdateSelection(
                                student.id,
                                student.selectionStatus === "ON_HOLD" ? "UNDER_REVIEW" : "ON_HOLD"
                              )
                            }
                            className={`py-1.5 rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 ${
                              student.selectionStatus === "ON_HOLD"
                                ? "bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 ring-1 ring-amber-400"
                                : "bg-slate-100 hover:bg-amber-600 hover:text-white text-slate-700"
                            }`}
                            title={
                              student.selectionStatus === "ON_HOLD"
                                ? "Candidate is On Hold (Absent restriction). Click to Remove Hold (restores to Under Review)."
                                : "Mark Candidate On Hold / Waitlist"
                            }
                          >
                            {student.selectionStatus === "ON_HOLD" ? (
                              <>
                                <RefreshCw className="w-3 h-3 text-amber-800" />
                                <span>Unhold</span>
                              </>
                            ) : (
                              <>
                                <Clock className="w-3 h-3" />
                                <span>Hold</span>
                              </>
                            )}
                          </button>

                          <button
                            disabled={actionLoading === student.id}
                            onClick={() => handleUpdateSelection(student.id, "NOT_SELECTED")}
                            className={`py-1.5 rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 ${
                              student.selectionStatus === "NOT_SELECTED"
                                ? "bg-rose-100 text-rose-800 border border-rose-300"
                                : "bg-slate-100 hover:bg-rose-600 hover:text-white text-slate-700"
                            }`}
                            title="Reject / Not Selected"
                          >
                            <X className="w-3 h-3" />
                            {student.selectionStatus === "NOT_SELECTED" ? "Rejected" : "Reject"}
                          </button>
                        </div>

                        {/* Inspect full profile, Send Custom Message, WhatsApp Invite & Delete button */}
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => openCustomEmailModal([student])}
                            className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-600 border border-blue-200 text-blue-700 hover:text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shrink-0 shadow-sm"
                            title="Send Custom Message / Email"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>Message</span>
                          </button>

                          <button
                            onClick={() => openWhatsAppInviteModal([student])}
                            className="p-1.5 bg-emerald-50 hover:bg-[#25D366] border border-emerald-200 text-[#25D366] hover:text-white rounded-lg transition shrink-0 shadow-sm"
                            title="Send WhatsApp Group Invitation Email"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => openInspectStudent(student)}
                            className="flex-1 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition text-center truncate"
                          >
                            Full Profile
                          </button>

                          <button
                            disabled={actionLoading === student.id}
                            onClick={() => handleDeleteStudent(student.id, student.name)}
                            className="p-1.5 bg-rose-50 hover:bg-red-600 border border-rose-200 text-rose-600 hover:text-white rounded-lg transition shrink-0"
                            title="Permanently Delete Student Account"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ---------------------------------------------------- */}
      {/* TAB 2: DATA TABLE VIEW */}
      {/* ---------------------------------------------------- */}
      {activeTab === "table" && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead>
                <tr className="text-slate-400 bg-slate-50/75 border-b border-slate-200 uppercase text-xs">
                  <th className="p-4 w-10">
                    <input
                      type="checkbox"
                      checked={students.length > 0 && selectedStudentIds.length === students.length}
                      onChange={toggleSelectAll}
                      className="accent-red-600 rounded"
                    />
                  </th>
                  <th className="p-4">Student</th>
                  <th className="p-4">Selection Status</th>
                  <th className="p-4">University & City</th>
                  <th className="p-4">Phone / Email</th>
                  <th className="p-4 text-center">Applied</th>
                  <th className="p-4 text-center">Attended (Present)</th>
                  <th className="p-4 text-center">Confirmed No-Show</th>
                  <th className="p-4">Total Earnings</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedStudentIds.includes(student.id)}
                        onChange={() => toggleSelectOne(student.id)}
                        className="accent-red-600 rounded"
                      />
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div
                          onClick={() => {
                            if (student.profilePhotoUrl) {
                              setLightboxPhoto(student.profilePhotoUrl);
                            } else {
                              openInspectStudent(student);
                            }
                          }}
                          className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden border border-slate-200 shrink-0 cursor-pointer hover:ring-2 hover:ring-red-500 transition shadow-xs"
                          title={student.profilePhotoUrl ? "Click to view photo" : "Click to view profile"}
                        >
                          {student.profilePhotoUrl ? (
                            <img src={student.profilePhotoUrl} alt={student.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-slate-400 font-bold">
                              {student.name.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span onClick={() => openInspectStudent(student)} className="cursor-pointer hover:text-red-600">
                              {student.name}
                            </span>
                            {student.status === "blocked" && (
                              <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                            )}
                          </div>
                          <div className="text-xs text-slate-400 font-semibold">{student.registrationNumber}</div>
                          {student.blockedReason ? (
                            <div
                              onClick={() => openInspectStudent(student)}
                              className="mt-1 text-[11px] text-rose-800 bg-rose-50 border border-rose-300 px-2 py-0.5 rounded cursor-pointer max-w-[220px] truncate hover:bg-rose-100 transition font-medium"
                              title={`Block Reason: ${student.blockedReason}`}
                            >
                              🚫 {student.blockedReason}
                            </div>
                          ) : student.adminRemarks ? (
                            <div
                              onClick={() => openInspectStudent(student)}
                              className="mt-1 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded cursor-pointer max-w-[220px] truncate hover:bg-amber-100 transition"
                              title={`Remarks: ${student.adminRemarks}`}
                            >
                              📝 {student.adminRemarks}
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      {student.status === "blocked" || student.isBlocked ? (
                        <div className="space-y-1">
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-600 text-white flex items-center gap-1 w-fit shadow-xs">
                            <Ban className="w-3 h-3" /> Blocked
                          </span>
                          {student.blockedReason && (
                            <div className="text-[10px] text-rose-700 font-medium max-w-[130px] truncate" title={student.blockedReason}>
                              {student.blockedReason}
                            </div>
                          )}
                        </div>
                      ) : (
                        <>
                          {student.selectionStatus === "SELECTED" && (
                            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                              ✓ Selected
                            </span>
                          )}
                          {student.selectionStatus === "ON_HOLD" && (
                            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                              ⏸ On Hold / Waitlist
                            </span>
                          )}
                          {student.selectionStatus === "UNDER_REVIEW" && (
                            student.completenessScore >= 100 ? (
                              <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1 w-fit">
                                <Sparkles className="w-3 h-3 text-amber-600" /> 100% Ready
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                ⏳ Under Review
                              </span>
                            )
                          )}
                          {student.selectionStatus === "NOT_SELECTED" && (
                            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
                              ✗ Not Selected
                            </span>
                          )}
                        </>
                      )}
                    </td>
                    <td className="p-4 text-xs text-slate-600">
                      <div className="font-medium text-slate-800">{student.university || "N/A"}</div>
                      <div className="text-slate-400">{student.city || "N/A"}</div>
                    </td>
                    <td className="p-4 text-xs text-slate-600">
                      {student.phone ? (
                        <div className="flex items-center gap-1.5">
                          <a
                            href={`tel:${student.phone}`}
                            className="font-bold text-emerald-700 hover:text-emerald-800 hover:underline flex items-center gap-1"
                            title="Click to dial"
                          >
                            <Phone className="w-3 h-3 text-emerald-600" />
                            <span>{student.phone}</span>
                          </a>
                          <a
                            href={`https://wa.me/91${student.phone.replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#25D366] hover:text-[#128C7E] ml-1"
                            title="Open WhatsApp Chat"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-[#25D366]" />
                          </a>
                        </div>
                      ) : (
                        <div className="text-slate-400">No Phone</div>
                      )}
                      <div className="text-slate-400 flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span className="break-all select-all font-mono text-xs text-slate-600 max-w-[240px]" title={student.email || "N/A"}>{student.email || "N/A"}</span>
                        {student.emailLogs && student.emailLogs.length > 0 && (
                          <span
                            onClick={() => openInspectStudent(student)}
                            className="cursor-pointer inline-flex items-center gap-1"
                            title={`Click to view email delivery & click history (${student.emailLogs.length} sent)`}
                          >
                            <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-1.5 py-0.5 rounded">
                              {student.emailLogs.length} sent
                            </span>
                            {student.emailLogs.some((l) => l.openedAt || l.openCount > 0) ? (
                              <span className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-extrabold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                                <Eye className="w-2.5 h-2.5" /> Opened
                              </span>
                            ) : (
                              <span className="bg-amber-50 text-amber-700 text-[10px] font-medium px-1.5 py-0.5 rounded">
                                Unopened
                              </span>
                            )}
                            {student.emailLogs.some((l) => l.clickedAt || l.clickCount > 0) && (
                              <span className="bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-extrabold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                                <MousePointerClick className="w-2.5 h-2.5" /> Clicked
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-center font-bold text-slate-700">{student.appliedCount}</td>
                    <td className="p-4 text-center">
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full text-xs font-extrabold">
                        ✓ {student.attendedCount}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      {(student.noShowCount || 0) > 0 ? (
                        <span className="bg-rose-100 text-rose-800 border border-rose-300 px-2 py-0.5 rounded-full text-xs font-extrabold flex items-center justify-center gap-1 w-fit mx-auto">
                          <AlertCircle className="w-3 h-3 text-rose-600" />
                          <span>{student.noShowCount}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs">0</span>
                      )}
                    </td>
                    <td className="p-4 font-extrabold text-slate-900 font-mono">₹{student.totalEarnings.toLocaleString()}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openCustomEmailModal([student])}
                          className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition"
                          title="Send Custom Message / Email"
                        >
                          <Mail className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openWhatsAppInviteModal([student])}
                          className="p-1.5 bg-emerald-50 text-[#25D366] hover:bg-[#25D366] hover:text-white rounded-lg transition"
                          title="Send WhatsApp Group Invitation Email"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openInspectStudent(student)}
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg"
                          title="Inspect Profile"
                        >
                          <History className="w-4 h-4" />
                        </button>
                        {student.selectionStatus === "ON_HOLD" && (
                          <button
                            disabled={actionLoading === student.id}
                            onClick={() => handleUpdateSelection(student.id, "UNDER_REVIEW")}
                            className="p-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 border border-amber-300 rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-sm"
                            title="Candidate is On Hold (Absent restriction). Click to Remove Hold (restores to Under Review)."
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span className="text-[10px]">Unhold</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleUpdateSelection(student.id, student.selectionStatus === "SELECTED" ? "NOT_SELECTED" : "SELECTED")}
                          className={`p-1.5 rounded-lg text-xs font-bold ${
                            student.selectionStatus === "SELECTED"
                              ? "bg-rose-100 text-rose-700 hover:bg-rose-200"
                              : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                          }`}
                          title={student.selectionStatus === "SELECTED" ? "Deselect" : "Select (Lifts hold)"}
                        >
                          {student.selectionStatus === "SELECTED" ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => handleToggleBlock(student)}
                          className={`p-1.5 rounded-lg ${
                            student.status === "active" && !student.isBlocked
                              ? "bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white"
                              : "bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white"
                          }`}
                          title={student.status === "active" && !student.isBlocked ? "Block Account (with Remarks & Email)" : "Unblock Account"}
                        >
                          {student.status === "active" && !student.isBlocked ? <Ban className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                        </button>
                        <button
                          disabled={actionLoading === student.id}
                          onClick={() => handleDeleteStudent(student.id, student.name)}
                          className="p-1.5 bg-rose-50 hover:bg-red-600 border border-rose-200 text-rose-600 hover:text-white rounded-lg transition"
                          title="Permanently Delete Student"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* TAB 3: DYNAMIC PROFILE FIELDS MANAGER */}
      {/* ---------------------------------------------------- */}
      {activeTab === "fields" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Create Field Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-5 h-5 text-red-600" />
              Add Custom Profile Field
            </h3>
            <p className="text-xs text-slate-500">
              Define permanent questions (e.g. Instagram Handle, Languages Spoken, Prior Hospitality Experience) required on candidate profiles.
            </p>

            <form onSubmit={handleCreateField} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Field Label *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Instagram Handle"
                  value={newFieldLabel}
                  onChange={(e) => {
                    setNewFieldLabel(e.target.value);
                    if (!newFieldKey) {
                      setNewFieldKey(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "_"));
                    }
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Field Key * (Unique identifier)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. instagram_handle"
                  value={newFieldKey}
                  onChange={(e) => setNewFieldKey(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 font-mono focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Input Type</label>
                <select
                  value={newFieldType}
                  onChange={(e) => setNewFieldType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-red-600"
                >
                  <option value="TEXT">Short Text</option>
                  <option value="PARAGRAPH">Long Paragraph / Bio</option>
                  <option value="NUMBER">Number</option>
                  <option value="SELECT">Dropdown Selection</option>
                  <option value="YESNO">Yes / No Switch</option>
                </select>
              </div>

              {newFieldType === "SELECT" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Dropdown Options (Comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. Fluent, Intermediate, Basic"
                    value={newFieldOptions}
                    onChange={(e) => setNewFieldOptions(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-red-600"
                  />
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isRequired"
                  checked={newFieldRequired}
                  onChange={(e) => setNewFieldRequired(e.target.checked)}
                  className="accent-red-600 rounded"
                />
                <label htmlFor="isRequired" className="text-xs font-semibold text-slate-700 cursor-pointer">
                  Mandatory field during student profile setup
                </label>
              </div>

              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-sm transition shadow-sm mt-4"
              >
                Create Profile Field
              </button>
            </form>
          </div>

          {/* List of Existing Fields */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Active Profile Dynamic Fields</h3>
            {fieldsLoading ? (
              <p className="text-sm text-slate-400 py-6 text-center">Loading fields...</p>
            ) : fields.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-slate-200 rounded-xl">
                <Sliders className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-500 font-semibold">No custom dynamic fields configured yet.</p>
                <p className="text-xs text-slate-400 mt-0.5">Use the form on the left to add fields.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {fields.map((f) => (
                  <div key={f.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{f.label}</span>
                        <code className="text-[11px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-mono">
                          {f.key}
                        </code>
                        {f.isRequired && (
                          <span className="text-[10px] font-bold uppercase bg-red-100 text-red-700 px-2 py-0.5 rounded">
                            Required
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Type: <span className="font-semibold text-slate-700">{f.type}</span>
                        {f.options && f.options.length > 0 && ` • Options: ${f.options.join(", ")}`}
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteField(f.id)}
                      className="p-2 text-rose-600 hover:bg-rose-100 rounded-lg transition"
                      title="Delete Field"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* CANDIDATE DETAIL INSPECTION MODAL */}
      {/* ---------------------------------------------------- */}
      {inspectStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-200 flex items-start justify-between bg-slate-50/50 rounded-t-2xl">
              <div className="flex items-center gap-4">
                <div
                  onClick={() => inspectStudent.profilePhotoUrl && setLightboxPhoto(inspectStudent.profilePhotoUrl)}
                  className={`w-14 h-14 rounded-full bg-slate-200 overflow-hidden border-2 border-white shadow ${
                    inspectStudent.profilePhotoUrl ? "cursor-pointer hover:ring-2 hover:ring-red-500 transition" : ""
                  }`}
                  title={inspectStudent.profilePhotoUrl ? "Click to view enlarged profile photo" : undefined}
                >
                  {inspectStudent.profilePhotoUrl ? (
                    <img src={inspectStudent.profilePhotoUrl} alt={inspectStudent.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-extrabold text-slate-500 text-lg">
                      {inspectStudent.name.charAt(0)}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900">{inspectStudent.name}</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                    <span className="font-mono font-bold bg-slate-200 text-slate-800 px-2 py-0.5 rounded">
                      {inspectStudent.registrationNumber}
                    </span>
                    <span>• {inspectStudent.university || "University Unspecified"}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setInspectStudent(null)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Photo Showcase Carousel / Grid */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-red-600" />
                  Permanent Profile Photos ({inspectStudent.photos.length || (inspectStudent.profilePhotoUrl ? 1 : 0)})
                </h4>

                {inspectStudent.photos.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {inspectStudent.photos.map((photo) => (
                      <div
                        key={photo.id}
                        onClick={() => setLightboxPhoto(photo.url)}
                        className="relative aspect-3/4 rounded-xl overflow-hidden border border-slate-200 group bg-slate-100 cursor-pointer shadow-xs hover:shadow-md hover:border-red-400 transition"
                        title="Click to expand full resolution photo"
                      >
                        <img
                          src={photo.url}
                          alt="Profile"
                          onError={(e) => {
                            (e.currentTarget as HTMLElement).style.display = "none";
                          }}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        {/* Hover Overlay */}
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                          <span className="bg-black/70 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow">
                            <Eye className="w-3 h-3" /> Expand
                          </span>
                        </div>
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2 text-white flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-red-600/90 px-1.5 py-0.5 rounded shadow-xs">
                            {photo.photoType}
                          </span>
                          {photo.isPrimary && (
                            <span className="text-[10px] font-bold uppercase bg-emerald-600 px-1.5 py-0.5 rounded shadow-xs">
                              Primary
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : inspectStudent.profilePhotoUrl ? (
                  <div
                    onClick={() => setLightboxPhoto(inspectStudent.profilePhotoUrl)}
                    className="w-48 aspect-3/4 rounded-xl overflow-hidden border border-slate-200 group cursor-pointer shadow-xs hover:shadow-md hover:border-red-400 relative transition"
                    title="Click to expand full resolution photo"
                  >
                    <img
                      src={inspectStudent.profilePhotoUrl}
                      alt="Profile"
                      onError={(e) => {
                        (e.currentTarget as HTMLElement).style.display = "none";
                      }}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                      <span className="bg-black/70 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow">
                        <Eye className="w-3 h-3" /> Expand
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-xs text-slate-400">
                    No high-resolution photos uploaded by this student yet.
                  </div>
                )}
              </div>

              {/* Physical & Contact Details */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-bold text-slate-400 uppercase block">Phone</span>
                      {isSuperAdmin && !isEditingPhone && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditPhoneValue(inspectStudent.phone || "");
                            setIsEditingPhone(true);
                          }}
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-1.5 py-0.5 rounded border border-blue-200 transition cursor-pointer"
                          title="Super Admin Only: Edit mobile number"
                        >
                          <Edit2 className="w-2.5 h-2.5" />
                          <span>Edit</span>
                        </button>
                      )}
                    </div>

                    {isEditingPhone ? (
                      <div className="mt-1.5 space-y-1.5">
                        <input
                          type="tel"
                          value={editPhoneValue}
                          onChange={(e) => setEditPhoneValue(e.target.value)}
                          placeholder="10-digit mobile number"
                          className="w-full bg-white border border-blue-400 rounded-lg px-2 py-1 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500 shadow-2xs"
                          autoFocus
                        />
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={handleSaveStudentPhone}
                            disabled={savingContact}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] py-1 rounded transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1 shadow-2xs"
                          >
                            <Check className="w-3 h-3" />
                            <span>{savingContact ? "Saving..." : "Save"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsEditingPhone(false)}
                            disabled={savingContact}
                            className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-[10px] py-1 px-2 rounded transition cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <span className="text-sm font-semibold text-slate-900 mt-0.5 block font-mono">{inspectStudent.phone || "N/A"}</span>
                    )}
                  </div>
                  {!isEditingPhone && inspectStudent.phone && (
                    <div className="mt-2 flex items-center gap-1.5">
                      <a
                        href={`tel:${inspectStudent.phone}`}
                        className="flex-1 flex items-center justify-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-1.5 px-2 rounded-lg transition"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Direct Call</span>
                      </a>
                      <a
                        href={`https://wa.me/91${inspectStudent.phone.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#128C7E] font-bold p-1.5 rounded-lg border border-[#25D366]/30 transition"
                        title="Open WhatsApp Chat"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-[#25D366]" />
                      </a>
                    </div>
                  )}
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-bold text-slate-400 uppercase block">Email</span>
                      {isSuperAdmin && !isEditingEmail && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditEmailValue(inspectStudent.email || "");
                            setIsEditingEmail(true);
                          }}
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-1.5 py-0.5 rounded border border-blue-200 transition cursor-pointer"
                          title="Super Admin Only: Edit email address"
                        >
                          <Edit2 className="w-2.5 h-2.5" />
                          <span>Edit</span>
                        </button>
                      )}
                    </div>

                    {isEditingEmail ? (
                      <div className="mt-1.5 space-y-1.5">
                        <input
                          type="email"
                          value={editEmailValue}
                          onChange={(e) => setEditEmailValue(e.target.value)}
                          placeholder="candidate@example.com"
                          className="w-full bg-white border border-blue-400 rounded-lg px-2 py-1 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500 shadow-2xs"
                          autoFocus
                        />
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={handleSaveStudentEmail}
                            disabled={savingContact}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] py-1 rounded transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1 shadow-2xs"
                          >
                            <Check className="w-3 h-3" />
                            <span>{savingContact ? "Saving..." : "Save"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsEditingEmail(false)}
                            disabled={savingContact}
                            className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-[10px] py-1 px-2 rounded transition cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <span
                        className="text-xs sm:text-[13px] font-semibold text-slate-900 mt-0.5 block break-all font-mono select-all leading-snug"
                        title={inspectStudent.email || "N/A"}
                      >
                        {inspectStudent.email || "N/A"}
                      </span>
                    )}
                  </div>
                  {!isEditingEmail && inspectStudent.email && (
                    <div className="mt-2 flex items-center gap-1.5">
                      <a
                        href={`mailto:${inspectStudent.email}`}
                        className="flex-1 flex items-center justify-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs py-1.5 px-2 rounded-lg border border-blue-200 transition"
                        title="Send email to student"
                      >
                        <Mail className="w-3 h-3 text-blue-600" />
                        <span>Send Mail</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          if (inspectStudent.email) {
                            navigator.clipboard.writeText(inspectStudent.email);
                            showToast("Email address copied to clipboard!");
                          }
                        }}
                        className="flex items-center justify-center bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold p-1.5 rounded-lg border border-slate-300 transition cursor-pointer"
                        title="Copy Email Address"
                      >
                        <Copy className="w-3.5 h-3.5 text-slate-600" />
                      </button>
                    </div>
                  )}
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[11px] font-bold text-slate-400 uppercase block">City</span>
                  <span className="text-sm font-semibold text-slate-900 mt-0.5 block">{inspectStudent.city || "N/A"}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[11px] font-bold text-slate-400 uppercase block">Gender / Height</span>
                  <span className="text-sm font-semibold text-slate-900 mt-0.5 block">
                    {inspectStudent.gender || "-"} / {inspectStudent.height || "-"}
                  </span>
                </div>
              </div>

              {/* Dynamic Field Answers */}
              {inspectStudent.dynamicFields && inspectStudent.dynamicFields.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Custom Profile Attributes
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {inspectStudent.dynamicFields.map((df, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                        <span className="font-bold text-slate-500 block">{df.label}</span>
                        <span className="font-semibold text-slate-900 mt-1 block">{df.value || "Not provided"}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Event Attendance & Reliability History */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Activity className="w-4 h-4 text-indigo-600" />
                      <span>Event Attendance & Reliability Record</span>
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Track attended events (present) vs confirmed but not present (no-show/absent).
                    </p>
                  </div>
                  {inspectStudent.totalEarnings > 0 && (
                    <span className="self-start sm:self-auto text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                      ₹{inspectStudent.totalEarnings.toLocaleString("en-IN")} Total Earned
                    </span>
                  )}
                </div>

                {/* 5-Metric Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
                  {/* Attended (Present) */}
                  <div className="p-3 bg-emerald-50/80 rounded-xl border border-emerald-300 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-center gap-1 text-emerald-700 font-bold mb-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Attended</span>
                      </div>
                      <span className="text-xl font-black text-emerald-900">{inspectStudent.attendedCount || 0}</span>
                    </div>
                    <span className="text-[10px] text-emerald-600 font-semibold mt-1">Present at Event</span>
                  </div>

                  {/* Confirmed No-Show */}
                  <div className="p-3 bg-rose-50/80 rounded-xl border border-rose-300 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-center gap-1 text-rose-700 font-bold mb-1">
                        <UserX className="w-3.5 h-3.5 text-rose-600" />
                        <span>No-Show</span>
                      </div>
                      <span className="text-xl font-black text-rose-900">{inspectStudent.noShowCount || 0}</span>
                    </div>
                    <span className="text-[10px] text-rose-600 font-semibold mt-1">Confirmed Absent</span>
                  </div>

                  {/* Confirmed Total */}
                  <div className="p-3 bg-sky-50 rounded-xl border border-sky-200 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-center gap-1 text-sky-700 font-bold mb-1">
                        <UserCheck className="w-3.5 h-3.5 text-sky-600" />
                        <span>Confirmed</span>
                      </div>
                      <span className="text-xl font-black text-sky-900">{inspectStudent.confirmedCount || 0}</span>
                    </div>
                    <span className="text-[10px] text-sky-600 font-semibold mt-1">Total Confirmed</span>
                  </div>

                  {/* Selected */}
                  <div className="p-3 bg-purple-50 rounded-xl border border-purple-200 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-center gap-1 text-purple-700 font-bold mb-1">
                        <Check className="w-3.5 h-3.5 text-purple-600" />
                        <span>Selected</span>
                      </div>
                      <span className="text-xl font-black text-purple-900">{inspectStudent.selectedCount || 0}</span>
                    </div>
                    <span className="text-[10px] text-purple-600 font-semibold mt-1">Approved Slots</span>
                  </div>

                  {/* Applied */}
                  <div className="p-3 bg-slate-100/80 rounded-xl border border-slate-300 col-span-2 sm:col-span-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-center gap-1 text-slate-600 font-bold mb-1">
                        <FileText className="w-3.5 h-3.5 text-slate-500" />
                        <span>Applied</span>
                      </div>
                      <span className="text-xl font-black text-slate-800">{inspectStudent.appliedCount || 0}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-semibold mt-1">All Applications</span>
                  </div>
                </div>

                {/* Filter Tabs for Application History */}
                <div className="pt-2 border-t border-slate-200">
                  <div className="flex items-center justify-between flex-wrap gap-2 mb-2.5">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Event History Breakdown ({inspectStudent.applications?.length || 0})
                    </span>
                    <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setInspectEventFilter("ALL")}
                        className={`px-2.5 py-1 rounded-lg font-bold transition ${
                          inspectEventFilter === "ALL"
                            ? "bg-slate-900 text-white shadow-xs"
                            : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                        }`}
                      >
                        All ({inspectStudent.applications?.length || 0})
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectEventFilter("ATTENDED")}
                        className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 ${
                          inspectEventFilter === "ATTENDED"
                            ? "bg-emerald-600 text-white shadow-xs"
                            : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Attended ({inspectStudent.attendedCount || 0})
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectEventFilter("NO_SHOW")}
                        className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 ${
                          inspectEventFilter === "NO_SHOW"
                            ? "bg-rose-600 text-white shadow-xs"
                            : "bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200"
                        }`}
                      >
                        <UserX className="w-3 h-3" />
                        No-Show ({inspectStudent.noShowCount || 0})
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectEventFilter("CONFIRMED")}
                        className={`px-2.5 py-1 rounded-lg font-bold transition ${
                          inspectEventFilter === "CONFIRMED"
                            ? "bg-sky-600 text-white shadow-xs"
                            : "bg-sky-50 text-sky-800 hover:bg-sky-100 border border-sky-200"
                        }`}
                      >
                        Confirmed ({inspectStudent.confirmedCount || 0})
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectEventFilter("APPLIED")}
                        className={`px-2.5 py-1 rounded-lg font-bold transition ${
                          inspectEventFilter === "APPLIED"
                            ? "bg-slate-700 text-white shadow-xs"
                            : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                        }`}
                      >
                        Applied ({inspectStudent.appliedCount || 0})
                      </button>
                    </div>
                  </div>

                  {/* Filtered Application Cards */}
                  {(() => {
                    const filteredApps = (inspectStudent.applications || []).filter((app) => {
                      if (inspectEventFilter === "ATTENDED") return app.isAttended;
                      if (inspectEventFilter === "NO_SHOW") return app.isNoShow;
                      if (inspectEventFilter === "CONFIRMED") return app.status === "CONFIRMED" || Boolean(app.confirmedAt);
                      if (inspectEventFilter === "APPLIED") return true;
                      return true;
                    });

                    if (filteredApps.length === 0) {
                      return (
                        <div className="p-4 bg-white rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
                          {inspectEventFilter === "ATTENDED" && "No attended events found for this candidate yet."}
                          {inspectEventFilter === "NO_SHOW" && "Great! No confirmed no-shows or unexplained absences recorded for this candidate."}
                          {inspectEventFilter === "CONFIRMED" && "No confirmed events found."}
                          {inspectEventFilter === "APPLIED" && "Candidate has not applied to any events."}
                          {inspectEventFilter === "ALL" && "No event applications on record."}
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                        {filteredApps.map((app) => (
                          <div
                            key={app.id}
                            className={`p-3 bg-white rounded-xl border text-xs shadow-xs space-y-2 transition ${
                              app.isAttended
                                ? "border-emerald-200 bg-emerald-50/20"
                                : app.isNoShow
                                ? "border-rose-200 bg-rose-50/20"
                                : app.status === "CONFIRMED"
                                ? "border-sky-200 bg-sky-50/10"
                                : "border-slate-200"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="space-y-0.5">
                                <Link
                                  href={`/admin/events/${app.eventId}`}
                                  target="_blank"
                                  className="font-bold text-slate-900 hover:text-indigo-600 flex items-center gap-1.5 transition group"
                                >
                                  <span>{app.eventName}</span>
                                  <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-indigo-600 transition" />
                                </Link>
                                <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                                  <span className="flex items-center gap-1">
                                    <CalendarDays className="w-3 h-3 text-slate-400" />
                                    {app.eventDate
                                      ? new Date(app.eventDate).toLocaleDateString("en-GB", {
                                          day: "numeric",
                                          month: "short",
                                          year: "numeric",
                                        })
                                      : "Date TBD"}
                                  </span>
                                  {app.eventLocation && (
                                    <span className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3 text-slate-400" />
                                      {app.eventLocation}
                                    </span>
                                  )}
                                  {app.workType && (
                                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
                                      {app.workType}
                                    </span>
                                  )}
                                  {app.paymentPerStudent > 0 && (
                                    <span className="font-semibold text-emerald-700">
                                      ₹{app.paymentPerStudent}/shift
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Action Badges */}
                              <div className="flex flex-col items-end gap-1 shrink-0">
                                {app.isAttended ? (
                                  <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                    Attended (Present)
                                  </span>
                                ) : app.isNoShow ? (
                                  <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1">
                                    <UserX className="w-3 h-3 text-rose-600" />
                                    Confirmed - No-Show
                                  </span>
                                ) : app.status === "CONFIRMED" ? (
                                  <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-sky-100 text-sky-800 border border-sky-300 flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-sky-600" />
                                    Confirmed Attending
                                  </span>
                                ) : app.status === "SELECTED" ? (
                                  <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-purple-100 text-purple-800 border border-purple-300">
                                    Selected
                                  </span>
                                ) : app.status === "CANCELLED" ? (
                                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                                    Cancelled
                                  </span>
                                ) : (
                                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                                    {app.status}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Additional attendance details / check-in / remarks */}
                            {(app.checkInTime || app.attendanceRemarks || app.callingRemarks) && (
                              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                                {app.checkInTime && (
                                  <span className="flex items-center gap-1 font-semibold text-emerald-700">
                                    <Clock className="w-3 h-3" />
                                    Checked In: {new Date(app.checkInTime).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                                  </span>
                                )}
                                {app.attendanceRemarks && (
                                  <span className="italic text-slate-500">
                                    Attendance Note: {app.attendanceRemarks}
                                  </span>
                                )}
                                {app.callingRemarks && (
                                  <span className="italic text-slate-500">
                                    Calling Note: {app.callingRemarks}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Email Communication & Action History */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-slate-500" />
                    <span>Email Communication & Delivery History</span>
                  </h4>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700">
                    {inspectStudent.emailLogs?.length || 0} Total Sent
                  </span>
                </div>

                {inspectStudent.emailLogs && inspectStudent.emailLogs.length > 0 ? (
                  <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    {inspectStudent.emailLogs.map((log) => {
                      const isOpened = Boolean(log.openedAt || log.openCount > 0);
                      const isClicked = Boolean(log.clickedAt || log.clickCount > 0);

                      return (
                        <div key={log.id} className="p-3 bg-white rounded-xl border border-slate-200 text-xs shadow-xs space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-bold text-slate-900 leading-tight">{log.subject}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                Template: <span className="font-semibold text-slate-700">{log.templateName || "Standard Notification"}</span>
                              </div>
                            </div>
                            <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                              {new Date(log.sentAt).toLocaleDateString("en-GB", {
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>

                          {/* Open and Click Tracking Audit Details */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                            {/* Open Status */}
                            <div className="flex items-center gap-1.5 text-[11px]">
                              {isOpened ? (
                                <span className="text-emerald-700 font-bold flex items-center gap-1">
                                  <Eye className="w-3.5 h-3.5 text-emerald-600" />
                                  Opened: {new Date(log.openedAt || log.sentAt).toLocaleDateString("en-GB", {
                                    day: "numeric",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })} ({log.openCount || 1}x)
                                </span>
                              ) : (
                                <span className="text-slate-400 font-medium flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                                  Unopened / Pending
                                </span>
                              )}
                            </div>

                            {/* Button Click Action */}
                            <div className="flex items-center gap-1.5 text-[11px]">
                              {isClicked ? (
                                <span className="text-blue-700 font-bold flex items-center gap-1">
                                  <MousePointerClick className="w-3.5 h-3.5 text-blue-600" />
                                  Action: {log.clickedAction === "CONFIRM_YES"
                                    ? "Confirmed Attendance"
                                    : log.clickedAction === "DECLINE_NO"
                                    ? "Declined Availability"
                                    : log.clickedAction === "JOIN_WHATSAPP"
                                    ? "Joined WhatsApp Group"
                                    : log.clickedAction || "Link Clicked"}{" "}
                                  at {new Date(log.clickedAt || log.sentAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                                </span>
                              ) : (
                                <span className="text-slate-400 font-medium">
                                  No button actions clicked
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-4 text-xs text-slate-400 italic bg-white rounded-xl border border-dashed border-slate-200">
                    No recorded emails sent to this candidate yet.
                  </div>
                )}
              </div>

              {/* Selection Decision & Admin Remarks Box */}
              <div className="p-5 bg-slate-900 text-white rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-extrabold text-base text-white">Selection Decision & Evaluation</h4>
                    <p className="text-xs text-slate-400">Update candidate remarks, eligibility status, or dispatch notification.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-800 border border-slate-700">
                      Status: {inspectStudent.selectionStatus}
                    </span>
                  </div>
                </div>

                {/* Dedicated Remarks Text Box with Save Button */}
                <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-amber-400" />
                      <span>Admin Remarks / Candidate Notes</span>
                    </label>
                    {savingRemarks && (
                      <span className="text-[11px] text-amber-400 font-semibold animate-pulse">Saving...</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customNote}
                      onChange={(e) => setCustomNote(e.target.value)}
                      placeholder="e.g. Excellent communication, waitlisted for morning batch, on hold..."
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500"
                    />
                    <button
                      type="button"
                      disabled={savingRemarks}
                      onClick={() => handleSaveRemarks(inspectStudent.id, customNote)}
                      className="bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition shrink-0 shadow"
                    >
                      {savingRemarks ? "Saving..." : "Save Remarks"}
                    </button>
                  </div>
                </div>

                {/* Blocked Notification Banner */}
                {(inspectStudent.status === "blocked" || inspectStudent.isBlocked) && (
                  <div className="bg-rose-950/80 border border-rose-500/60 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-rose-200">
                    <div className="flex items-start gap-2.5">
                      <Ban className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-extrabold text-white text-sm flex items-center gap-2">
                          <span>ACCOUNT BLOCKED</span>
                          {inspectStudent.blockedAt && (
                            <span className="text-[11px] font-normal text-rose-300">
                              ({new Date(inspectStudent.blockedAt).toLocaleDateString()})
                            </span>
                          )}
                        </div>
                        <div className="text-rose-200 mt-1">
                          <strong>Reason / Remarks:</strong> {inspectStudent.blockedReason || inspectStudent.adminRemarks || "Policy violation"}
                        </div>
                        <div className="text-[11px] text-rose-400 mt-0.5">
                          Restricted from applying to all events. Identifiers (Roll No, Phone, Email) are barred.
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUnblockStudent(inspectStudent)}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs shrink-0 transition flex items-center justify-center gap-1.5 shadow cursor-pointer"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Unblock Account</span>
                    </button>
                  </div>
                )}

                {/* On Hold Notification Banner */}
                {inspectStudent.selectionStatus === "ON_HOLD" && (
                  <div className="bg-amber-950/60 border border-amber-500/50 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-200">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>
                        Candidate is <strong>ON HOLD</strong> (restricted from applying due to past event absence). Click <strong>Remove Hold</strong> or <strong>Approve & Select</strong> to reinstate.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUpdateSelection(inspectStudent.id, "UNDER_REVIEW")}
                      className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-900 rounded-lg font-bold text-xs shrink-0 transition flex items-center justify-center gap-1 shadow-sm cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Remove Hold</span>
                    </button>
                  </div>
                )}

                {/* Quick Status Dropdown & Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-slate-300">Mark Status:</label>
                    <select
                      value={inspectStudent.selectionStatus}
                      onChange={(e) => handleUpdateSelection(inspectStudent.id, e.target.value as any)}
                      className="bg-slate-800 border border-slate-700 text-white text-xs font-bold px-3 py-2 rounded-xl focus:outline-none focus:border-red-500"
                    >
                      <option value="SELECTED">Selected (Approved)</option>
                      <option value="UNDER_REVIEW">Under Review</option>
                      <option value="ON_HOLD">⏸ On Hold (Absent / Restricted)</option>
                      <option value="NOT_SELECTED">Rejected / Not Selected</option>
                    </select>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sendEmailToggle}
                      onChange={(e) => setSendEmailToggle(e.target.checked)}
                      className="accent-red-600 rounded"
                    />
                    Dispatch status email to student
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-800">
                  <button
                    onClick={() => {
                      const target = inspectStudent;
                      setInspectStudent(null);
                      openCustomEmailModal([target]);
                    }}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition shadow flex items-center gap-1.5"
                    title="Send custom email with placeholder tags to this student"
                  >
                    <Mail className="w-4 h-4" />
                    Send Custom Message
                  </button>
                  <button
                    onClick={() => handleUpdateSelection(inspectStudent.id, "SELECTED")}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow flex items-center gap-1.5"
                    title="Approve student and lift any hold"
                  >
                    <UserCheck className="w-4 h-4" />
                    Approve & Select
                  </button>
                  {inspectStudent.selectionStatus === "ON_HOLD" ? (
                    <button
                      onClick={() => handleUpdateSelection(inspectStudent.id, "UNDER_REVIEW")}
                      className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition shadow flex items-center gap-1.5"
                      title="Remove hold and restore candidate to Under Review"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Remove Hold (Restore)
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUpdateSelection(inspectStudent.id, "ON_HOLD")}
                      className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition shadow flex items-center gap-1.5"
                      title="Mark as On Hold / Waitlist"
                    >
                      <Clock className="w-4 h-4" />
                      Mark as Hold
                    </button>
                  )}
                  <button
                    onClick={() => handleUpdateSelection(inspectStudent.id, "NOT_SELECTED")}
                    className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow flex items-center gap-1.5"
                  >
                    <UserX className="w-4 h-4" />
                    Reject
                  </button>
                  <button
                    onClick={() => handleUpdateSelection(inspectStudent.id, "UNDER_REVIEW")}
                    className="bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs px-4 py-2 rounded-xl transition"
                  >
                    Under Review
                  </button>
                  {inspectStudent.status === "blocked" || inspectStudent.isBlocked ? (
                    <button
                      onClick={() => handleUnblockStudent(inspectStudent)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition shadow flex items-center gap-1.5"
                      title="Unblock this student and lift all application bans"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Unblock Account
                    </button>
                  ) : (
                    <button
                      onClick={() => handleOpenBlockModal(inspectStudent)}
                      className="bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition shadow flex items-center gap-1.5"
                      title="Block student account with remarks and notification email"
                    >
                      <Ban className="w-4 h-4" />
                      Block Account
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteStudent(inspectStudent.id, inspectStudent.name)}
                    className="bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 font-bold text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
                    title="Permanently Delete Student Profile & Records"
                  >
                    <Trash2 className="w-4 h-4 text-rose-400" />
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* CUSTOM EMAIL BROADCAST & MESSAGE MODAL               */}
      {/* ---------------------------------------------------- */}
      {emailModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl border border-slate-200">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-700">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-600/30 border border-blue-400/40 flex items-center justify-center text-blue-400 shadow-inner">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold flex items-center gap-2">
                    Custom Email Dispatch
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-600/40 border border-blue-400/50 text-blue-300">
                      {emailTargetStudents.length === 1
                        ? `1 Recipient: ${emailTargetStudents[0]?.name}`
                        : `${emailTargetStudents.length} Selected Students`}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Personalized messaging with drag-and-drop placeholder tags.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEmailModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Modal Content */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1 text-slate-900">
              {/* ASSOCIATED EVENT SELECTOR */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-blue-50/70 border border-blue-200 p-3.5 rounded-2xl">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-blue-600" />
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Associated Event Target</span>
                    <span className="text-[11px] text-slate-500 block">Used for dynamic event link, date, pickup time & pay tags</span>
                  </div>
                </div>
                <select
                  value={emailSelectedEventId}
                  onChange={(e) => setEmailSelectedEventId(e.target.value)}
                  className="bg-white border border-blue-300 text-slate-800 text-xs font-bold rounded-xl px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none shadow-2xs max-w-xs"
                >
                  <option value="ALL">-- Select Event for Dynamic Link & Tags --</option>
                  {eventsList.map((ev: any) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.name} {ev.date ? `(${new Date(ev.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              {/* PLACEHOLDER TAGS TOOLBAR */}
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    Interactive Placeholder Tags
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium">
                    Click to insert or drag & drop into Subject / Body
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {PLACEHOLDER_TAGS.map((tagItem) => (
                    <button
                      key={tagItem.tag}
                      type="button"
                      draggable={true}
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", tagItem.tag);
                      }}
                      onClick={() => insertTag(tagItem.tag)}
                      className="group bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-400 text-slate-700 hover:text-blue-700 rounded-xl px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 transition shadow-2xs hover:shadow-xs active:scale-95 cursor-grab"
                      title={`${tagItem.desc} (Example: ${tagItem.example})`}
                    >
                      <GripVertical className="w-3 h-3 text-slate-300 group-hover:text-blue-500" />
                      <code className="text-[11px] font-bold text-blue-600 bg-blue-50 px-1 py-0.5 rounded">
                        {tagItem.tag}
                      </code>
                      <span className="text-slate-500 text-[11px] group-hover:text-blue-800">
                        ({tagItem.label})
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Template Presets */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-500 uppercase text-[11px]">Quick Templates:</span>
                  <button
                    type="button"
                    onClick={() => setTemplateModalOpen(true)}
                    className="text-[11px] font-bold text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-0.5"
                  >
                    <Plus className="w-3 h-3" />
                    Manage
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsWhatsAppInviteMode(true);
                    setCustomEmailSubject("Topline ODC: Join our Official WhatsApp Group & Work Together with Friends 🚀");
                    setCustomEmailBody(
                      "Hi {{name}},\n\nWe're excited to have you registered with Topline ODC!\n\nTap the buttons above to join our official WhatsApp group and share the invite with your friends so you can work events together!\n\n⭐ Why Join the WhatsApp Group?\n• 🔔 Instant Event Alerts: First access as soon as new event slots and shifts open.\n• 🤝 Work Together with Friends: Coordinate duty schedules and work the same shifts with your college buddies.\n• 💬 Direct Coordinator Support: Fast answers on timings, transport, grooming rules, and verified payouts.\n\nBest regards,\nTopline ODC Operations & Student Recruitment Team"
                    );
                  }}
                  className="px-2.5 py-1 bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-500 hover:to-teal-500 rounded-lg font-bold transition flex items-center gap-1 shadow-2xs"
                  title="Short, high-converting WhatsApp Group invite with Join and Share buttons"
                >
                  <MessageSquare className="w-3 h-3 text-emerald-200" />
                  <span>💬 WhatsApp Group Invite</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsWhatsAppInviteMode(false);
                    setCustomEmailSubject("🎉 Opportunity: You are eligible for {{eventName}} — Apply Now!");
                    setCustomEmailBody(
                      "Hi {{name}},\n\n🎉 You are eligible for the upcoming Topline ODC event!\n\n[Apply for the Event – Topline ODC]({{applyLink}})\n\n🍽️ {{eventWorkType}}\n📅 Date: {{eventDate}} 🕒 Pickup Time: {{pickupTime}}\n\nRequirements:\n• Clean shave is mandatory • Short & well-groomed hair • Black formal shoes 👞 • High-length formal socks 🧦 • Good grooming and professional appearance\n\nIf you are interested and available, please confirm your slot through the link below:\n[Apply for the Event – Topline ODC]({{applyLink}})\n\nRegards,\nTopline ODC Team"
                    );
                  }}
                  className="px-2.5 py-1 bg-gradient-to-r from-red-600 to-rose-600 text-white hover:from-red-500 hover:to-rose-500 rounded-lg font-bold transition flex items-center gap-1 shadow-2xs"
                  title="Send invitation with dynamic event details and 1-click apply button"
                >
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  <span>🎉 Event Invitation & Apply</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsWhatsAppInviteMode(false);
                    setCustomEmailSubject("⚡ Complete Your Profile (100%) to Qualify for Upcoming Events — {{name}}");
                    setCustomEmailBody(
                      "Dear {{name}},\n\nWe noticed your Topline profile is currently incomplete.\n\n⭐ IMPORTANT: To be eligible and prioritized for upcoming premium catering, banquet, and hotel events, candidates must complete 100% of their profile details!\n\n📋 Please complete your missing details:\n1. Academic details (Roll/Reg No: {{registrationNumber}}, College: {{university}})\n2. Height, Age, and City information\n3. Mandatory formal full-length photos & clear portrait photo\n4. Active UPI ID for direct shift payout transfer\n\n👉 Tap the button below to complete your profile now:\n{{profileLink}}\n\nMake your profile 100% ready today and start receiving event duty selections!\n\nBest regards,\nTopline Operations & Recruitment Team"
                    );
                  }}
                  className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 rounded-lg font-bold transition flex items-center gap-1 shadow-2xs"
                  title="Template for reminding students to complete 100% of profile to qualify for events"
                >
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  <span>100% Profile Completion</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsWhatsAppInviteMode(false);
                    setCustomEmailSubject("Important Notice for {{name}} — Topline ODC");
                    setCustomEmailBody(
                      "Hi {{name}},\n\nWe have an important announcement for all Topline candidates from {{university}}.\n\nPlease review your portal dashboard for upcoming schedules and duty confirmations.\n\nBest regards,\nTopline Operations Team"
                    );
                  }}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition"
                >
                  General Notice
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsWhatsAppInviteMode(false);
                    setCustomEmailSubject("Profile Update Reminder — {{name}} (Topline ODC)");
                    setCustomEmailBody(
                      "Hello {{name}},\n\nYour profile status is currently {{selectionStatus}}.\n\nTo ensure rapid selection for premium catering and banquet assignments in {{city}}, please ensure your formal full-length photos and academic information (Roll No: {{registrationNumber}}) are up-to-date on your student portal.\n\nBest regards,\nTopline Recruitment Coordination"
                    );
                  }}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition"
                >
                  Photo Verification
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsWhatsAppInviteMode(false);
                    setCustomEmailSubject("Grooming & Shift Readiness Checklist — {{name}}");
                    setCustomEmailBody(
                      "Dear {{name}},\n\nAs a registered Topline team member, please maintain the mandatory grooming standards for all upcoming events:\n\n1. Clean pressed black formal trousers and white shirt\n2. Polished black formal shoes and socks\n3. Neatly groomed hair and clean personal presentation\n4. Carry your college ID (Roll No: {{registrationNumber}})\n\nThank you,\nTopline Operations Team"
                    );
                  }}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition"
                >
                  Grooming Checklist
                </button>

                {/* Dynamic Custom Templates */}
                {customTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setIsWhatsAppInviteMode(false);
                      setCustomEmailSubject(tpl.subject);
                      setCustomEmailBody(tpl.body);
                    }}
                    className="px-2.5 py-1 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 rounded-lg font-bold transition flex items-center gap-1 shadow-2xs"
                    title={`Custom Template: ${tpl.subject}`}
                  >
                    <Sparkles className="w-3 h-3 text-red-500" />
                    {tpl.name}
                  </button>
                ))}
              </div>

              {/* TAB TOGGLE: COMPOSE VS PREVIEW */}
              <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                <button
                  type="button"
                  onClick={() => setEmailTab("compose")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    emailTab === "compose"
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Compose Message
                </button>
                <button
                  type="button"
                  onClick={() => setEmailTab("preview")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    emailTab === "preview"
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Live Preview ({emailTargetStudents[0]?.name || "Student"})
                </button>
              </div>

              {/* COMPOSE VIEW */}
              {emailTab === "compose" && (
                <div className="space-y-4">
                  {isWhatsAppInviteMode && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs animate-in fade-in">
                      <div className="flex items-center gap-2.5 text-emerald-900">
                        <MessageSquare className="w-4 h-4 text-[#25D366] shrink-0" />
                        <div>
                          <span className="font-bold">WhatsApp Invitation Mode:</span> Sending high-converting invite email with <strong>Join WhatsApp Group</strong> and <strong>Share Invitation with Friends</strong> buttons.
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsWhatsAppInviteMode(false)}
                        className="text-[11px] font-bold text-emerald-700 hover:text-emerald-950 underline shrink-0 cursor-pointer"
                      >
                        Switch to Standard Email
                      </button>
                    </div>
                  )}

                  {isWhatsAppInviteMode && (
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-bold text-emerald-900 uppercase">
                          Official WhatsApp Group Invite Link *
                        </label>
                        <span className="text-[11px] text-emerald-700">
                          Students will be redirected here when tapping &quot;Join WhatsApp Group&quot;
                        </span>
                      </div>
                      <input
                        type="url"
                        value={whatsappGroupLinkInput}
                        onChange={(e) => setWhatsappGroupLinkInput(e.target.value)}
                        placeholder="https://chat.whatsapp.com/..."
                        className="w-full bg-emerald-50/50 border border-emerald-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Email Subject Line *
                    </label>
                    <input
                      ref={subjectInputRef}
                      type="text"
                      required
                      value={customEmailSubject}
                      onFocus={() => setLastFocusedField("subject")}
                      onChange={(e) => setCustomEmailSubject(e.target.value)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const tag = e.dataTransfer.getData("text/plain");
                        if (tag) insertTag(tag);
                      }}
                      placeholder="e.g. Important Update for {{name}} — Topline ODC"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase">
                        Email Message Body *
                      </label>
                      <span className="text-[11px] text-slate-400">
                        Line breaks will be preserved as paragraphs
                      </span>
                    </div>
                    <textarea
                      ref={messageTextareaRef}
                      rows={9}
                      required
                      value={customEmailBody}
                      onFocus={() => setLastFocusedField("body")}
                      onChange={(e) => setCustomEmailBody(e.target.value)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const tag = e.dataTransfer.getData("text/plain");
                        if (tag) insertTag(tag);
                      }}
                      placeholder="Type your message here or drag & drop tags..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm text-slate-900 font-normal leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition font-mono"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={customEmailBranding}
                      onChange={(e) => setCustomEmailBranding(e.target.checked)}
                      className="accent-blue-600 rounded"
                    />
                    <span className="font-semibold">
                      Include Topline ODC official header banner and portal link button
                    </span>
                  </label>
                </div>
              )}

              {/* LIVE PREVIEW VIEW */}
              {emailTab === "preview" && (
                <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 text-white space-y-4">
                  <div className="text-xs text-slate-400 border-b border-slate-800 pb-3 space-y-1">
                    <div>
                      <span className="font-bold text-slate-300">To: </span>
                      <span className="text-blue-400">
                        {emailTargetStudents[0]?.name || "Student"} &lt;
                        {emailTargetStudents[0]?.email || "student@example.com"}&gt;
                      </span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-300">Subject: </span>
                      <span className="text-white font-semibold">{getPreviewText(customEmailSubject)}</span>
                    </div>
                  </div>

                  {/* Simulated Email Container */}
                  <div className="bg-[#111827] border border-slate-700 rounded-xl overflow-hidden max-w-xl mx-auto shadow-lg">
                    {customEmailBranding && (
                      <div className="bg-[#ED0000] p-4 text-center">
                        <h1 className="m-0 text-white text-lg font-extrabold tracking-wider">TOPLINE ODC</h1>
                      </div>
                    )}
                    <div className="p-6">
                      <div className="inline-block bg-blue-600 text-white text-[11px] font-bold px-3 py-1 rounded-full mb-4">
                        OFFICIAL NOTIFICATION
                      </div>
                      <h2 className="text-white text-lg font-bold mb-3">
                        Dear {getPreviewText("{{name}}")},
                      </h2>

                      {/* TOP HERO BUTTONS (Immediately visible upon opening email without scrolling) */}
                      {isWhatsAppInviteMode && (
                        <div className="bg-emerald-950/60 border-2 border-emerald-500/60 rounded-2xl p-4 my-4 text-center space-y-3 shadow-lg animate-in fade-in">
                          <p className="text-xs font-bold text-emerald-300 uppercase tracking-wider m-0">
                            ⚡ Topline ODC Official WhatsApp Community
                          </p>
                          <div className="space-y-2.5">
                            <span className="block bg-[#25D366] hover:bg-[#1ebd5a] text-white font-extrabold text-sm px-5 py-3.5 rounded-xl shadow-md transition cursor-pointer">
                              👉 Join WhatsApp Group &rarr;
                            </span>
                            <span className="block bg-slate-800 hover:bg-slate-700 border-2 border-sky-400 text-sky-200 font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition cursor-pointer">
                              📲 Share Invitation with Friends
                            </span>
                          </div>
                          <p className="text-[11px] text-emerald-200/90 font-medium m-0">
                            👥 Tap <em>Share Invitation</em> to invite college friends so you can work events together!
                          </p>
                        </div>
                      )}

                      <div className="text-slate-300 text-sm leading-relaxed space-y-3 whitespace-pre-wrap">
                        {(() => {
                          const previewContent = getPreviewText(customEmailBody);
                          const parts = previewContent.split(/(\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g);
                          return parts.map((part, i) => {
                            const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
                            if (linkMatch) {
                              return (
                                <div key={i} className="my-4 text-center">
                                  <a
                                    href={linkMatch[2]}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-block bg-[#ED0000] hover:bg-[#c90000] text-white font-bold text-sm px-6 py-3 rounded-xl shadow-lg transition"
                                  >
                                    {linkMatch[1]} &rarr;
                                  </a>
                                </div>
                              );
                            }
                            return <span key={i}>{part}</span>;
                          });
                        })()}
                      </div>

                      {/* Bottom action for standard emails or bottom repeat */}
                      {isWhatsAppInviteMode ? (
                        <div className="text-center mt-5 pt-3 border-t border-slate-800">
                          <span className="inline-block bg-[#25D366] text-white font-bold text-xs px-5 py-2.5 rounded-lg shadow cursor-pointer">
                            👉 Join WhatsApp Group &rarr;
                          </span>
                        </div>
                      ) : (
                        <div className="text-center mt-6">
                          <span className="inline-block bg-[#ED0000] text-white font-bold text-xs px-5 py-2.5 rounded-lg shadow">
                            {customEmailSubject.toLowerCase().includes("profile") || customEmailBody.toLowerCase().includes("profile") || customEmailBody.toLowerCase().includes("100%")
                              ? "👉 Complete Your Profile (100%)"
                              : "Go to Topline Portal"}
                          </span>
                        </div>
                      )}
                    </div>
                    {customEmailBranding && (
                      <div className="p-4 bg-slate-900 text-center text-[11px] text-slate-500 border-t border-slate-800">
                        &copy; {new Date().getFullYear()} Topline ODC & Catering Management. All rights reserved.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setEmailModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
              >
                Cancel
              </button>

              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-xs text-slate-700 font-semibold cursor-pointer bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl border border-slate-300 transition">
                  <input
                    type="checkbox"
                    checked={sendTestEmailCopy}
                    onChange={(e) => setSendTestEmailCopy(e.target.checked)}
                    className="accent-blue-600 rounded w-3.5 h-3.5"
                  />
                  <span>Send test copy to <code className="text-blue-700 bg-blue-50 px-1 py-0.5 rounded text-[11px]">chiluverushivaprasad01@gmail.com</code></span>
                </label>

                <span className="text-xs text-slate-500 font-medium hidden sm:inline">
                  {emailTargetStudents.length} email{emailTargetStudents.length > 1 ? "s" : ""}
                </span>
                <button
                  type="button"
                  disabled={emailSending}
                  onClick={handleSendCustomEmail}
                  className={`${
                    isWhatsAppInviteMode
                      ? "bg-emerald-600 hover:bg-emerald-500"
                      : "bg-blue-600 hover:bg-blue-500"
                  } text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow transition flex items-center gap-2 disabled:opacity-50`}
                >
                  {emailSending ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Dispatching...</span>
                    </>
                  ) : (
                    <>
                      {isWhatsAppInviteMode ? <MessageSquare className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />}
                      <span>
                        {isWhatsAppInviteMode ? "Send WhatsApp Invites" : "Send"} to {emailTargetStudents.length} Student{emailTargetStudents.length > 1 ? "s" : ""}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Email Template Manager Modal */}
      <EmailTemplateManagerModal
        isOpen={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        scope="STUDENT"
        placeholderTags={PLACEHOLDER_TAGS}
        onTemplatesUpdated={(tpls) => setCustomTemplates(tpls)}
        onSelectTemplate={(tpl) => {
          setCustomEmailSubject(tpl.subject);
          setCustomEmailBody(tpl.body);
        }}
      />

      {/* ---------------------------------------------------- */}
      {/* FULLSCREEN PHOTO LIGHTBOX MODAL */}
      {/* ---------------------------------------------------- */}
      {lightboxPhoto && (
        <div
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-70 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl max-h-[90vh] flex flex-col items-center justify-center cursor-default"
          >
            <img
              src={lightboxPhoto}
              alt="Enlarged photo preview"
              className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl border border-white/10"
            />
            
            {/* Top-Right Quick Actions */}
            <div className="absolute top-3 right-3 flex items-center gap-2">
              <a
                href={lightboxPhoto}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="bg-black/70 hover:bg-black text-white p-2.5 rounded-full backdrop-blur-md border border-white/20 transition hover:scale-105 shadow-lg"
                title="Open original photo in new tab"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="bg-black/70 hover:bg-black text-white p-2.5 rounded-full backdrop-blur-md border border-white/20 transition hover:scale-105 shadow-lg"
                title="Close Lightbox (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ---------------------------------------------------- */}
      {/* CAMPAIGN RECIPIENT BREAKDOWN & ENGAGEMENT AUDIT MODAL */}
      {/* ---------------------------------------------------- */}
      {isCampaignDetailsModalOpen && (
        <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-between gap-3 border-b border-slate-700">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                  <Activity className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-extrabold text-white truncate">
                      {activeCampaign ? activeCampaign.title : "All Dispatched Broadcasts & Email Notifications"}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-extrabold shrink-0">
                      Audit Breakdown
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate">
                    {activeCampaign
                      ? activeCampaign.subtitle
                      : `Consolidated view of ${emailAnalytics.candidatesEmailedCount} candidates across ${emailAnalytics.totalEmailsSent} emails`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsCampaignDetailsModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 flex items-center justify-center transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Campaign Metrics Summary Strip */}
            <div className="bg-slate-950 p-3 sm:p-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-white border-b border-slate-800">
              <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                <span className="text-[10px] font-semibold text-slate-400 uppercase block">Total Sent</span>
                <span className="text-lg font-black text-white">{activeEmailAnalytics.totalEmailsSent}</span>
              </div>
              <div className="bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-900/50">
                <span className="text-[10px] font-semibold text-emerald-400 uppercase block">Opened / Read</span>
                <span className="text-lg font-black text-emerald-300">
                  {activeEmailAnalytics.openedEmailsCount}{" "}
                  <span className="text-xs font-semibold text-emerald-400/80">({activeEmailAnalytics.openRate}%)</span>
                </span>
              </div>
              <div className="bg-amber-950/40 p-2.5 rounded-xl border border-amber-900/50">
                <span className="text-[10px] font-semibold text-amber-400 uppercase block">Pending Unopened</span>
                <span className="text-lg font-black text-amber-300">
                  {activeEmailAnalytics.unopenedEmailsCount}{" "}
                  <span className="text-xs font-semibold text-amber-400/80">
                    ({activeEmailAnalytics.totalEmailsSent > 0 ? Math.round((activeEmailAnalytics.unopenedEmailsCount / activeEmailAnalytics.totalEmailsSent) * 100) : 0}%)
                  </span>
                </span>
              </div>
              <div className="bg-blue-950/40 p-2.5 rounded-xl border border-blue-900/50">
                <span className="text-[10px] font-semibold text-blue-400 uppercase block">Button Actions Clicked</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-lg font-black text-blue-300">{activeEmailAnalytics.clickedCount}</span>
                  <div className="flex items-center gap-1 text-[10px]">
                    <span className="text-emerald-400 font-bold">✓ {activeEmailAnalytics.confirmedCount}</span>
                    {activeEmailAnalytics.declinedCount > 0 && <span className="text-rose-400 font-bold">✗ {activeEmailAnalytics.declinedCount}</span>}
                    {activeEmailAnalytics.whatsappJoinedCount > 0 && <span className="text-[#25D366] font-bold">WA {activeEmailAnalytics.whatsappJoinedCount}</span>}
                  </div>
                </div>
              </div>
            </div>

            {/* Campaign Modal Controls: Search & Tabs */}
            <div className="p-3 sm:p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              {/* Filter Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                <button
                  type="button"
                  onClick={() => setCampaignRecipientTab("ALL")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                    campaignRecipientTab === "ALL"
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                  }`}
                >
                  All ({modalRecipientsList.length})
                </button>
                <button
                  type="button"
                  onClick={() => setCampaignRecipientTab("OPENED")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                    campaignRecipientTab === "OPENED"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Opened ({modalCounts.opened})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCampaignRecipientTab("UNOPENED")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                    campaignRecipientTab === "UNOPENED"
                      ? "bg-amber-600 text-white shadow-xs"
                      : "bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200"
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Unopened ({modalCounts.unopened})</span>
                </button>
                {modalCounts.confirmed > 0 && (
                  <button
                    type="button"
                    onClick={() => setCampaignRecipientTab("CONFIRMED")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                      campaignRecipientTab === "CONFIRMED"
                        ? "bg-emerald-700 text-white shadow-xs"
                        : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-300"
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>YES ({modalCounts.confirmed})</span>
                  </button>
                )}
                {modalCounts.declined > 0 && (
                  <button
                    type="button"
                    onClick={() => setCampaignRecipientTab("DECLINED")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                      campaignRecipientTab === "DECLINED"
                        ? "bg-rose-600 text-white shadow-xs"
                        : "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200"
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>NO ({modalCounts.declined})</span>
                  </button>
                )}
                {modalCounts.whatsapp > 0 && (
                  <button
                    type="button"
                    onClick={() => setCampaignRecipientTab("WHATSAPP")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                      campaignRecipientTab === "WHATSAPP"
                        ? "bg-[#25D366] text-white shadow-xs"
                        : "bg-emerald-50 text-[#128C7E] hover:bg-emerald-100 border border-emerald-200"
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp ({modalCounts.whatsapp})</span>
                  </button>
                )}
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={campaignSearchQuery}
                  onChange={(e) => setCampaignSearchQuery(e.target.value)}
                  placeholder="Search recipients..."
                  className="w-full pl-8.5 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-red-600"
                />
              </div>
            </div>

            {/* Recipient Table List */}
            <div className="flex-1 overflow-y-auto max-h-[50vh]">
              {filteredModalRecipients.length === 0 ? (
                <div className="p-10 text-center text-slate-400">
                  <Mail className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-xs font-semibold">No recipients found matching current filter</p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-500 uppercase font-extrabold text-[10px] tracking-wider sticky top-0 bg-slate-100 z-10">
                      <th className="p-3">Candidate</th>
                      <th className="p-3">Contact Details</th>
                      <th className="p-3">Dispatched</th>
                      <th className="p-3">Open Status</th>
                      <th className="p-3">Button Action Click</th>
                      <th className="p-3 text-right">Quick Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {filteredModalRecipients.map(({ student, log }) => {
                      const isOpened = Boolean(log.openedAt || log.openCount > 0);
                      const isClicked = Boolean(log.clickedAt || log.clickCount > 0);

                      return (
                        <tr key={`${student.id}_${log.id}`} className="hover:bg-slate-50/80 transition">
                          <td className="p-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden shrink-0 border border-slate-200">
                                {student.profilePhotoUrl ? (
                                  <img src={student.profilePhotoUrl} alt={student.name} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center font-bold text-slate-500 text-[10px]">
                                    {student.name.charAt(0)}
                                  </div>
                                )}
                              </div>
                              <div>
                                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                  <span>{student.name}</span>
                                  {student.selectionStatus === "SELECTED" && (
                                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-bold">Selected</span>
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-400 font-mono">{student.registrationNumber || "No Reg"}</div>
                              </div>
                            </div>
                          </td>

                          <td className="p-3">
                            <div className="font-medium text-slate-900 flex items-center gap-1.5">
                              <span>{student.phone}</span>
                              {student.phone && student.phone !== "N/A" && (
                                <a
                                  href={`https://wa.me/91${student.phone.replace(/[^0-9]/g, "")}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#25D366] hover:opacity-80"
                                  title="Chat on WhatsApp"
                                >
                                  <MessageSquare className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate max-w-[180px]">
                              {student.university || "University N/A"} • {student.city || ""}
                            </div>
                          </td>

                          <td className="p-3 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                            {new Date(log.sentAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>

                          <td className="p-3">
                            {isOpened ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 font-extrabold text-[10px]">
                                <Eye className="w-3 h-3" />
                                <span>
                                  Opened ({log.openCount || 1}x) •{" "}
                                  {new Date(log.openedAt || log.sentAt).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-700 font-semibold text-[10px]">
                                <Clock className="w-3 h-3" />
                                <span>Unopened / Pending</span>
                              </span>
                            )}
                          </td>

                          <td className="p-3">
                            {isClicked ? (
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-extrabold text-[10px] ${
                                  log.clickedAction === "CONFIRM_YES"
                                    ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                                    : log.clickedAction === "DECLINE_NO"
                                    ? "bg-rose-50 border-rose-300 text-rose-800"
                                    : log.clickedAction === "JOIN_WHATSAPP"
                                    ? "bg-emerald-50 border-emerald-300 text-[#128C7E]"
                                    : "bg-blue-50 border-blue-300 text-blue-800"
                                }`}
                              >
                                <MousePointerClick className="w-3 h-3" />
                                <span>
                                  {log.clickedAction === "CONFIRM_YES"
                                    ? "YES, Available"
                                    : log.clickedAction === "DECLINE_NO"
                                    ? "NO, Declined"
                                    : log.clickedAction === "JOIN_WHATSAPP"
                                    ? "Joined WhatsApp"
                                    : "Clicked Action Link"}
                                </span>
                                {log.clickedAt && (
                                  <span className="font-normal opacity-80 text-[9px]">
                                    (
                                    {new Date(log.clickedAt).toLocaleDateString("en-IN", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                    )
                                  </span>
                                )}
                              </span>
                            ) : (
                              <span className="text-slate-400 text-[10px] italic">No action clicked</span>
                            )}
                          </td>

                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setIsCampaignDetailsModalOpen(false);
                                  openInspectStudent(student);
                                }}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                                title="Inspect student profile"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setIsCampaignDetailsModalOpen(false);
                                  openCustomEmailModal([student]);
                                }}
                                className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 transition cursor-pointer"
                                title="Send direct follow-up email"
                              >
                                <Mail className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-500">
                Showing <strong>{filteredModalRecipients.length}</strong> of <strong>{modalRecipientsList.length}</strong> recipients
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const idsToSelect = filteredModalRecipients.map((r) => r.student.id);
                    setSelectedStudentIds((prev) => Array.from(new Set([...prev, ...idsToSelect])));
                    setIsCampaignDetailsModalOpen(false);
                    setToastMessage(`Selected ${idsToSelect.length} candidate(s) in the main roster.`);
                    setTimeout(() => setToastMessage(null), 3000);
                  }}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Select Filtered Candidates ({filteredModalRecipients.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsCampaignDetailsModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODAL: BLOCK STUDENT ACCOUNT WITH REMARKS & EMAIL */}
      {/* ---------------------------------------------------- */}
      {blockingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl flex flex-col">
            {/* Header */}
            <div className="p-5 bg-rose-950/40 border-b border-rose-900/40 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-600/20 border border-rose-500/30 flex items-center justify-center text-rose-500 shadow-inner">
                  <Ban className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-base leading-tight">Block Student Account</h3>
                  <p className="text-xs text-rose-300/80 mt-0.5">
                    Write violation remarks and dispatch block notice email
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBlockingStudent(null)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4 text-xs text-slate-300">
              {/* Student Summary Card */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-slate-300 text-sm overflow-hidden shrink-0">
                    {blockingStudent.profilePhotoUrl ? (
                      <img src={blockingStudent.profilePhotoUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      blockingStudent.name.charAt(0)
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-white text-sm truncate">{blockingStudent.name}</div>
                    <div className="text-[11px] text-slate-400 font-mono truncate">
                      {blockingStudent.registrationNumber || "No Roll No"} &bull; {blockingStudent.phone || "No Phone"}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono break-all select-all">{blockingStudent.email || "No Email"}</div>
                  </div>
                </div>
                <span className="bg-rose-500/10 border border-rose-500/30 text-rose-400 px-2 py-1 rounded-lg text-[10px] font-extrabold shrink-0">
                  Target for Ban
                </span>
              </div>

              {/* Reason / Remarks Textarea */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-200 flex items-center justify-between">
                  <span>
                    Reason / Remarks for Blocking <span className="text-rose-500">*</span>
                  </span>
                  <span className="text-[11px] text-slate-400 font-normal">Included in student email</span>
                </label>
                <textarea
                  value={blockReasonInput}
                  onChange={(e) => setBlockReasonInput(e.target.value)}
                  placeholder="e.g. Violation of attendance rules, unexcused absence, misconduct..."
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition shadow-inner"
                />
                <p className="text-[11px] text-slate-400 leading-tight">
                  This explanation will be permanently recorded in the candidate&apos;s admin remarks and emailed directly to them.
                </p>
              </div>

              {/* Email Notification Option */}
              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-950/60 border border-slate-800 cursor-pointer hover:border-slate-700 transition">
                <input
                  type="checkbox"
                  checked={sendBlockEmailCheckbox}
                  onChange={(e) => setSendBlockEmailCheckbox(e.target.checked)}
                  className="mt-0.5 accent-rose-600 rounded cursor-pointer"
                />
                <div className="flex-1">
                  <span className="text-xs font-bold text-slate-200 block">
                    Dispatch official notification email to candidate
                  </span>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    Candidate receives an official notice stating their account has been blocked with the remarks above, notice that they cannot apply for further events, and a direct WhatsApp button to contact <strong>7986955634</strong>.
                  </p>
                </div>
              </label>

              {/* Strict Multi-Identifier Ban Notice */}
              <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-900/40 text-[11px] text-rose-300 flex items-start gap-2.5 leading-relaxed">
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block font-bold mb-0.5">Strict Application Ban Enforced:</strong>
                  This candidate and ANY new event applications or registrations matching their Roll No (<strong>{blockingStudent.registrationNumber || "N/A"}</strong>), Phone (<strong>{blockingStudent.phone || "N/A"}</strong>), or Email (<strong>{blockingStudent.email || "N/A"}</strong>) will be strictly rejected.
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isBlockingSubmitting}
                onClick={() => setBlockingStudent(null)}
                className="px-4 py-2 border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isBlockingSubmitting || !blockReasonInput.trim()}
                onClick={handleConfirmBlock}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <Ban className="w-4 h-4" />
                <span>{isBlockingSubmitting ? "Blocking Account..." : "Confirm & Block Account"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

