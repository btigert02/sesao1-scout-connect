/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/purity */
/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { FeeReportTemplates } from './FeeReportTemplates';
import { 
  Users, 
  Wallet, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Upload, 
  LogOut, 
  Download, 
  Printer, 
  BookOpen, 
  ChevronRight, 
  ArrowLeft, 
  Search, 
  Check, 
  X,
  CreditCard,
  Building,
  Phone,
  Mail,
  User,
  Info,
  Calendar,
  Sparkles,
  FileCheck,
  Eye,
  PlusCircle,
  HelpCircle,
  Award,
  GraduationCap,
  AwardIcon,
  ShieldCheck,
  CheckCircle,
  Trash2,
  Edit3,
  Plus,
  Briefcase,
  School,
  Bell,
  Settings,
  Save,
  Copy,
  Share2,
  Loader2,
  FileType
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, BorderStyle, WidthType, AlignmentType, HeadingLevel, PageOrientation } from 'docx';
import { saveAs } from 'file-saver';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';

import { 
  MOCK_SCHOOLS, 
  BANK_INFO, 
  getStandardForms,
  saveStandardForms,
  MOCK_COURSES,
  DOCUMENT_CENTER_FILES,
  getSubmissions, 
  createSubmission, 
  approveSubmission, 
  rejectSubmission, 
  reviewSubmission,
  getStats, 
  calculateBreakdown,
  getRegistrations,
  saveRegistrations,
  getMedalApplications,
  saveMedalApplications,
  getUserCredentials,
  saveUserCredentials,
  registerCourse,
  applyMedal,
  approveRegistration,
  approveMedal,
  rejectMedal,
  getRegisteredUsers,
  saveRegisteredUsers,
  getTeachers,
  getSchools,
  saveSchools,
  getAgencies,
  saveAgencies,
  getPositions,
  savePositions,
  getGroupRequests,
  saveGroupRequests,
  getTeacherRegistrations
} from '@/lib/dbMock';
import { generatePromptPayPayload } from '@/lib/promptpay';

const OFFICIAL_POSITIONS = {
  teacher: [
    'ครูผู้ช่วย',
    'ครู',
    'ครูชำนาญการ',
    'ครูชำนาญการพิเศษ',
    'ครูเชี่ยวชาญ',
    'ครูเชี่ยวชาญพิเศษ'
  ],
  executive: [
    'รองผู้อำนวยการชำนาญการ',
    'รองผู้อำนวยการชำนาญการพิเศษ',
    'รองผู้อำนวยการเชี่ยวชาญ',
    'ผู้อำนวยการชำนาญการ',
    'ผู้อำนวยการชำนาญการพิเศษ',
    'ผู้อำนวยการเชี่ยวชาญ',
    'ผู้อำนวยการเชี่ยวชาญพิเศษ'
  ],
  personnel: [
    'ศึกษานิเทศก์ชำนาญการ',
    'ศึกษานิเทศก์ชำนาญการพิเศษ',
    'ศึกษานิเทศก์เชี่ยวชาญ',
    'เจ้าพนักงานธุรการ',
    'เจ้าหน้าที่การเงินและบัญชี',
    'นักจัดการงานทั่วไป',
    'นักวิชาการศึกษาปฏิบัติการ',
    'นักวิชาการศึกษาชำนาญการ',
    'นักวิชาการศึกษาชำนาญการพิเศษ',
    'นักจิตวิทยาโรงเรียนประจำสำนักงานเขตพื้นที่การศึกษา',
    'พนักงานราชการ',
    'เจ้าหน้าที่สนับสนุนการศึกษา'
  ]
};

export default function Home() {
  // Authentication & Session
  const [user, setUser] = useState(null); // { name, role, schoolId, schoolName, email }
  const [loginRole, setLoginRole] = useState('school'); // 'school' | 'admin'
  const [selectedSchoolId, setSelectedSchoolId] = useState('sch-3');
  const [adminName, setAdminName] = useState('นายสมชาย ใจดี');
  const [schoolContactName, setSchoolContactName] = useState('นางอารีย์ พลอยดี');
  const [schoolContactPhone, setSchoolContactPhone] = useState('083-456-7890');
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [userCred, setUserCred] = useState({ beads: 'ไม่มีคุณวุฒิ', certNo: '-', approvedDate: '-' });
  
  // Registration simulator state
  const [isRegistering, setIsRegistering] = useState(false);
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPosition, setRegPosition] = useState('teacher'); // 'teacher' | 'executive' | 'personnel'
  const [regPositionText, setRegPositionText] = useState('ครู'); // ตำแหน่งทางวิชาการ/ตำแหน่งจริง
  const [isCustomRegPosition, setIsCustomRegPosition] = useState(false);
  const [isCustomEditPosition, setIsCustomEditPosition] = useState(false);
  const [regCitizenId, setRegCitizenId] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [loginCitizenId, setLoginCitizenId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regSchoolId, setRegSchoolId] = useState('sch-3');
  const [regEmail, setRegEmail] = useState('');
  const [regWoodbadge, setRegWoodbadge] = useState('ไม่มีคุณวุฒิ'); // คุณวุฒิลูกเสือเริ่มต้น
  
  const [forms, setForms] = useState([]);
  
  // Standard Form management states
  const [editingForm, setEditingForm] = useState(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formFormat, setFormFormat] = useState('PDF');
  const [formSize, setFormSize] = useState('');
  const [formFileData, setFormFileData] = useState('');
  const [formFileName, setFormFileName] = useState('');

  // Master data states
  const [schools, setSchools] = useState([]);
  const [agencies, setAgencies] = useState([]);
  const [positions, setPositions] = useState([]);

  // States for adding master data inputs
  const [newSchoolName, setNewSchoolName] = useState('');
  const [newSchoolDistrict, setNewSchoolDistrict] = useState('พระนคร');
  const [newSchoolCode, setNewSchoolCode] = useState('');
  
  const [newAgencyName, setNewAgencyName] = useState('');
  const [newPositionName, setNewPositionName] = useState('');
  const [schoolSearchQuery, setSchoolSearchQuery] = useState('');

  // States for editing registered users
  const [editingUser, setEditingUser] = useState(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserPhone, setEditUserPhone] = useState('');
  const [editUserEmail, setEditUserEmail] = useState('');
  const [editUserPosition, setEditUserPosition] = useState('teacher');
  const [editUserPositionText, setEditUserPositionText] = useState('');
  const [editUserSchoolId, setEditUserSchoolId] = useState('');
  const [editUserBeads, setEditUserBeads] = useState('ไม่มีคุณวุฒิ');
  const [editUserCertNo, setEditUserCertNo] = useState('-');
  const [editUserApprovedDate, setEditUserApprovedDate] = useState('-');
  const [editUserCitizenId, setEditUserCitizenId] = useState('');
  const [editUserPassword, setEditUserPassword] = useState('');
  const [editUserRole, setEditUserRole] = useState('school');
  const [userSearchQuery, setUserSearchQuery] = useState('');
  
  // Navigation & Sub-views
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'wizard' | 'resources' | 'training' | 'admin' | 'group_setup'
  
  // Group Setup Flow States
  const [groupSetupStep, setGroupSetupStep] = useState(1);
  const [groupSetupData, setGroupSetupData] = useState({
    requestGroup: false,
    groups: [],
    units: [],
    commanders: [],
    uploadedPdfName: '',
    uploadedPdfPreview: null,
    showTeacherQrModal: false
  });
  const [expandedAdminReqId, setExpandedAdminReqId] = useState(null);
  const [adminRejectComments, setAdminRejectComments] = useState({});
  const [adminSubTab, setAdminSubTab] = useState('documents'); // 'documents' | 'registrations' | 'medals' | 'master_data' | 'users'
  
  // Data State
  const [submissions, setSubmissions] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [medalApps, setMedalApps] = useState([]);
  const [appStats, setAppStats] = useState({ totalScouts: 0, totalBudget: 0, pendingCount: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [groupRequests, setGroupRequests] = useState([]);
  
  // E-Document Submission Form State
  const slc1Ref = useRef(null);
  const slc2Ref = useRef(null);
  const [newRequestType, setNewRequestType] = useState('troop_setup'); // 'troop_setup' | 'leader_appointment' | 'camp_permission' | 'fee_report'
  const [wizardStep, setWizardStep] = useState(1);
  const [schoolProfileInputs, setSchoolProfileInputs] = useState({
    troopName: '',
    address: '',
    troopPhone: '',
    troopFax: '',
    troopEmail: '',
    directorName: 'นายสมชาย ใจดี',
    responsibleName: '',
    responsiblePosition: '',
    responsiblePhone: '',
    responsibleEmail: '',
    docNumber: '',
    docDate: '',
    docSubject: 'ขอตั้งกลุ่ม/กอง และแต่งตั้งผู้บังคับบัญชา',
    docHead: 'ผู้อำนวยการลูกเสือเขตพื้นที่การศึกษามัธยมศึกษากรุงเทพมหานคร เขต 1',
    docAttachment: '',
    docBody: '',
    docOffice: 'กลุ่มบริหารงานวิชาการ',
    docAddress: ''
  });
  const [docInputs, setDocInputs] = useState({
    fiscalYear: 2569,
    directorName: 'นายสมชาย ใจดี',
    senderName: '',
    senderPhone: '',
    senderEmail: '',
    description: '',
    uploadedPdfName: '',
    uploadedPdfPreview: null,
    scoutSamrong: 0,
    scoutSamarn: 0,
    scoutSamarnRunYai: 450,
    scoutWisamarn: 120,
    leadersAnnual: 12,
    leadersLifetime: 4,
    officialsLifetime: 1,
    slipFile: null,
    slipName: '',
    slipPreview: null,
    campDocs: {
      officialLetter: { name: '', preview: null },
      project: { name: '', preview: null },
      order: { name: '', preview: null },
      consent: { name: '', preview: null },
      itinerary: { name: '', preview: null },
      students: { name: '', preview: null },
      map: { name: '', preview: null },
      contingency: { name: '', preview: null },
      insurance: { name: '', preview: null }
    },
    safetyRulesChecked: {
      carRental: false,
      inspection: false,
      insurance: false,
      noNightTravel: false,
      driversLimit: false,
      contingencyPlan: false
    },
    // สลช.1 (Troop Setup) Specific Fields
    troopType: 'group', // 'group' | 'unit'
    troopNumber: '',
    groupNumber: '',
    troopCategory: 'สามัญรุ่นใหญ่', // 'สำรอง', 'สามัญ', 'สามัญรุ่นใหญ่', 'วิสามัญ'
    troopBranch: 'เสนา',
    troopLocation: '', 
    proposedName: '',
    // สลช.1 Extra Fields for PDF
    writtenAt: '',
    docDate: '',
    writerName: '',
    writerPosition: '',
    addressHouseNo: '',
    addressMoo: '',
    addressRoad: '',
    addressSubDistrict: '',
    addressDistrict: '',
    addressProvince: '',
    addressPhone: '',
    addressPostalCode: '',
    submitTo: 'ผู้อำนวยการลูกเสือจังหวัด',
    applicantCount: '',
    commanders: [{ name: '', qualification: '' }], 
    
    // สลช.2 (Leader Appointment) Specific Fields
    applicantIdCard: '',
    applicantOccupation: '',
    applicantPosition: '',
    applicantDob: '',
    applicantAge: '',
    applicantScoutQual: '',
    applicantScoutQualType: '',
    leaderPosition: 'ผู้อำนวยการลูกเสือโรงเรียน',
    endorserName: '',
    endorserPosition: '',
    // สลช.2 Extra Fields for PDF
    slc2WrittenAt: '',
    slc2DocDate: '',
    slc2SubmitTo: 'ผู้อำนวยการลูกเสือจังหวัด',
    slc2SchoolName: '',
    slc2SchoolSubDistrict: '',
    slc2SchoolDistrict: '',
    slc2SchoolProvince: '',
    slc2AddressHouseNo: '',
    slc2AddressMoo: '',
    slc2AddressRoad: '',
    slc2AddressSubDistrict: '',
    slc2AddressDistrict: '',
    slc2AddressProvince: '',
    slc2AddressPhone: '',
    slc2AddressPostalCode: '',
    slc2ApplyUnitName: '',
    slc2ApplyGroupNo: '',
    slc2ApplyTroopNo: '',
    slc2ApplyType: '',
    slc2ApplyBranch: '',
    slc2EndorserScoutPos: '',
    slc2EndorserAffiliation: '',
    slc2EndorserAddressHouseNo: '',
    slc2EndorserAddressMoo: '',
    slc2EndorserAddressRoad: '',
    slc2EndorserAddressSubDistrict: '',
    slc2EndorserAddressDistrict: '',
    slc2EndorserAddressProvince: '',
    slc2EndorserAddressPhone: ''
  });

  // Training & Medals E-Services State
  const [selectedCourse, setSelectedCourse] = useState(null); // For enrollment modal
  const [courseSlipName, setCourseSlipName] = useState('');
  const [courseSlipPreview, setCourseSlipPreview] = useState(null);
  
  const [medalInputs, setMedalInputs] = useState({
    medalClass: 'เหรียญลูกเสือสดุดี ชั้นที่ 3',
    achievements: '',
    portfolioName: '',
    portfolioPreview: null,
    // Checklist qualifications
    checkService: false,
    checkInvolvement: false,
    checkScoutMind: false
  });

  // Resource Hub Search Filter
  const [formSearch, setFormSearch] = useState('');
  
  // Active Review State (for Area Officials)
  const [reviewItem, setReviewItem] = useState(null);
  const [reviewRegItem, setReviewRegItem] = useState(null);
  const [reviewMedalItem, setReviewMedalItem] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectModalType, setRejectModalType] = useState('document'); // 'document' | 'medal'
  
  // Fee Report List State
  const [scoutPersonnelList, setScoutPersonnelList] = useState([{ id: 1, name: '', idCard: '', type: 'รายปี', amount: 30, note: '' }]);
  const [scoutsList, setScoutsList] = useState([{ id: 1, name: '', idCard: '', amount: 5, note: '' }]);
  
  // PDF Generation loading state
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [isGeneratingGroupPDF, setIsGeneratingGroupPDF] = useState(false);
  const [isGeneratingWord, setIsGeneratingWord] = useState(false);
  
  const printTemplateRef = useRef(null);

  // Load draft from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('scoutDocDraft');
      if (saved) {
        const parsed = JSON.parse(saved);
        setDocInputs(prev => ({
          ...prev,
          ...parsed,
          // Exclude fields that can't be reliably cached (e.g. File objects or transient state)
          slipFile: prev.slipFile,
          uploadedPdfPreview: prev.uploadedPdfPreview,
          campDocs: prev.campDocs
        }));
      }
      
      const savedScoutsList = localStorage.getItem('feeReportScoutsList');
      if (savedScoutsList) setScoutsList(JSON.parse(savedScoutsList));
      
      const savedPersonnelList = localStorage.getItem('feeReportPersonnelList');
      if (savedPersonnelList) setScoutPersonnelList(JSON.parse(savedPersonnelList));
    } catch (e) {
      console.error('Failed to load draft from localStorage', e);
    }
  }, []);

  // Save draft to localStorage when docInputs changes
  useEffect(() => {
    try {
      const toSave = { ...docInputs };
      // Remove File/Blob fields before saving to prevent caching issues
      delete toSave.slipFile;
      delete toSave.uploadedPdfPreview;
      delete toSave.campDocs;
      localStorage.setItem('scoutDocDraft', JSON.stringify(toSave));
    } catch (e) {
      console.error('Failed to save draft to localStorage', e);
    }
  }, [docInputs]);

  // Initialize and Sync Database States
  useEffect(() => {
    setSubmissions(getSubmissions());
    setRegistrations(getRegistrations());
    setMedalApps(getMedalApplications());
    setAppStats(getStats());
    setRegisteredUsers(getRegisteredUsers());
    
    // Fetch schools from API (Excel data) and fallback to local storage
    fetch('/api/schools')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) {
          setSchools(data.data);
          saveSchools(data.data);
        } else {
          setSchools(getSchools());
        }
      })
      .catch(err => {
        console.error("Failed to fetch schools API", err);
        setSchools(getSchools());
      });

    setAgencies(getAgencies());
    setPositions(getPositions());
    setForms(getStandardForms());
    setGroupRequests(getGroupRequests());
  }, []);

  // Auto-sync selected contact when school or registered users list changes
  useEffect(() => {
    const filtered = registeredUsers.filter(u => u.schoolId === selectedSchoolId);
    if (filtered.length > 0) {
      setSchoolContactName(filtered[0].name);
      setSchoolContactPhone(filtered[0].phone);
    } else {
      setSchoolContactName('');
      setSchoolContactPhone('');
    }
  }, [selectedSchoolId, registeredUsers]);

  // Update Stats and state lists when data changes
  const refreshData = () => {
    setSubmissions(getSubmissions());
    setRegistrations(getRegistrations());
    setMedalApps(getMedalApplications());
    setAppStats(getStats());
  };

  // Load group setup draft on mount
  useEffect(() => {
    if (user && user.schoolId && activeTab === 'group_setup') {
      try {
        const savedDraft = localStorage.getItem(`scout_connect_group_setup_draft_${user.schoolId}`);
        if (savedDraft) {
          const parsed = JSON.parse(savedDraft);
          setGroupSetupData(parsed);
        }
      } catch (e) {
        console.error("Error loading draft", e);
      }
    }
  }, [user, activeTab]);

  const saveGroupSetupDraft = () => {
    if (user && user.schoolId) {
      localStorage.setItem(`scout_connect_group_setup_draft_${user.schoolId}`, JSON.stringify(groupSetupData));
      alert("บันทึกข้อมูลแบบร่างเรียบร้อยแล้ว ท่านสามารถกลับมาทำต่อได้ในภายหลัง");
    }
  };

  // Sync Wood Badge Credentials on login user change
  useEffect(() => {
    if (user && ['school', 'admin'].includes(user.role)) {
      const activeSchoolId = user.role === 'admin' ? selectedSchoolId : user.schoolId;
      const creds = getUserCredentials();
      const current = creds[schoolContactName] || { beads: 'ไม่มีคุณวุฒิวูดแบดจ์', certNo: '-', approvedDate: '-' };
      setUserCred(current);
      
      let currentSchool = schools.find(s => s.id === activeSchoolId);
      if (!currentSchool) {
         currentSchool = schools.find(s => s.name === user.schoolName) || {};
      }
      
      setDocInputs(prev => ({
        ...prev,
        senderName: schoolContactName,
        senderPhone: schoolContactPhone,
        senderEmail: user.email,
        directorName: currentSchool.directorName || currentSchool.responsibleName || (user.position === 'executive' ? schoolContactName : prev.directorName) || 'นายสมชาย ใจดี',
        troopName: currentSchool.troopName || '',
        troopAddress: currentSchool.address || '',
        troopPhone: currentSchool.troopPhone || '',
        troopFax: currentSchool.troopFax || '',
        troopEmail: currentSchool.troopEmail || '',
        responsibleName: currentSchool.responsibleName || '',
        responsiblePosition: currentSchool.responsiblePosition || '',
        responsiblePhone: currentSchool.responsiblePhone || '',
        responsibleEmail: currentSchool.responsibleEmail || '',
        troopLocation: currentSchool.address || prev.troopLocation,
        proposedName: currentSchool.troopName || currentSchool.name || prev.proposedName
      }));

      setSchoolProfileInputs(prev => ({
        ...prev,
        troopName: prev.troopName || currentSchool.troopName || (currentSchool.name ? `กองลูกเสือ${currentSchool.name}` : ''),
        address: prev.address || currentSchool.address || '',
        troopPhone: prev.troopPhone || currentSchool.troopPhone || currentSchool.phone || '',
        troopFax: prev.troopFax || currentSchool.troopFax || '',
        troopEmail: prev.troopEmail || currentSchool.troopEmail || '',
        directorName: prev.directorName || currentSchool.directorName || 'นายสมชาย ใจดี',
        responsibleName: prev.responsibleName || currentSchool.responsibleName || '',
        responsiblePosition: prev.responsiblePosition || currentSchool.responsiblePosition || '',
        responsiblePhone: prev.responsiblePhone || currentSchool.responsiblePhone || '',
        responsibleEmail: prev.responsibleEmail || currentSchool.responsibleEmail || ''
      }));
    }
  }, [user, schoolContactName, schoolContactPhone, schools, selectedSchoolId]);

  const handleSaveSchoolProfile = () => {
    if (!user) return;
    const activeSchoolId = user.role === 'admin' ? selectedSchoolId : user.schoolId;
    if (!activeSchoolId) return;
    
    // Update the school in the schools array
    let matched = false;
    let updatedSchools = schools.map(s => {
      if (s.id === activeSchoolId) {
        matched = true;
        return {
          ...s,
          ...schoolProfileInputs
        };
      }
      return s;
    });
    
    if (!matched) {
      updatedSchools = updatedSchools.map(s => {
        if (s.name === user.schoolName) {
          return {
            ...s,
            ...schoolProfileInputs
          };
        }
        return s;
      });
    }
    
    setSchools(updatedSchools);
    saveSchools(updatedSchools);
    alert('บันทึกข้อมูลพื้นฐานโรงเรียนเรียบร้อยแล้ว');
  };

  // Login Simulator
  const handleLogin = (e) => {
    e.preventDefault();
    if (!loginCitizenId.trim() || !loginPassword.trim()) {
      alert('กรุณากรอกข้อมูลหมายเลขบัตรประชาชนและรหัสผ่านให้ครบถ้วน');
      return;
    }

    if (loginRole === 'admin') {
      if (
        (loginCitizenId.trim() === '9999999999999' && loginPassword.trim() === 'admin') ||
        (loginCitizenId.trim() === 'admin' && loginPassword.trim() === 'admin')
      ) {
        const adminProfile = {
          name: `${adminName}`,
          role: 'admin',
          schoolId: null,
          schoolName: 'สำนักงานเขตพื้นที่การศึกษามัธยมศึกษากรุงเทพมหานคร เขต 1',
          email: 'officer.scout@sesao1.go.th'
        };
        setUser(adminProfile);
        setActiveTab('admin');
        setAdminSubTab('documents');
      } else {
        const found = registeredUsers.find(
          u => u.citizenId === loginCitizenId.trim() && u.password === loginPassword.trim() && u.role === 'admin'
        );
        if (found) {
          const adminProfile = {
            name: found.name,
            role: 'admin',
            schoolId: found.schoolId,
            schoolName: found.schoolName || 'สำนักงานเขตพื้นที่การศึกษามัธยมศึกษากรุงเทพมหานคร เขต 1',
            email: found.email
          };
          setUser(adminProfile);
          setActiveTab('admin');
          setAdminSubTab('documents');
        } else {
          alert('หมายเลขบัตรประชาชนหรือรหัสผ่านเจ้าหน้าที่ไม่ถูกต้อง');
          return;
        }
      }
    } else {
      const found = registeredUsers.find(
        u => u.citizenId === loginCitizenId.trim() && u.password === loginPassword.trim()
      );
      if (!found) {
        alert('หมายเลขบัตรประชาชนหรือรหัสผ่านไม่ถูกต้อง');
        return;
      }

      if (found.role === 'admin') {
        const adminProfile = {
          name: found.name,
          role: 'admin',
          schoolId: found.schoolId,
          schoolName: found.schoolName || 'สำนักงานเขตพื้นที่การศึกษามัธยมศึกษากรุงเทพมหานคร เขต 1',
          email: found.email
        };
        setUser(adminProfile);
        setActiveTab('admin');
        setAdminSubTab('documents');
      } else {
        const sch = schools.find(s => s.id === found.schoolId);
        const schoolProfile = {
          name: found.name,
          role: 'school',
          schoolId: found.schoolId,
          schoolName: found.schoolName,
          email: found.email,
          position: found.position,
          positionText: found.positionText,
          academicPosition: found.academicPosition
        };
        setUser(schoolProfile);
        
        setSelectedSchoolId(found.schoolId);
        setSchoolContactName(found.name);
        setSchoolContactPhone(found.phone);

        setActiveTab('dashboard');
      }
    }

    setLoginCitizenId('');
    setLoginPassword('');

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 }
    });
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (!regName.trim() || !regPhone.trim()) {
      alert('กรุณากรอกข้อมูลชื่อและเบอร์โทรศัพท์ให้ครบถ้วน');
      return;
    }

    if (!regCitizenId.trim() || regCitizenId.trim().length !== 13) {
      alert('กรุณากรอกหมายเลขบัตรประชาชนให้ครบ 13 หลัก');
      return;
    }

    if (!regPassword.trim() || regPassword.trim().length < 4) {
      alert('กรุณากรอกรหัสผ่านอย่างน้อย 4 ตัวอักษร');
      return;
    }

    const sch = schools.find(s => s.id === regSchoolId);
    if (!sch) return;

    let posText = '';
    let defaultRoleSlug = 'teacher';
    if (regPosition === 'teacher') {
      posText = 'ครู';
      defaultRoleSlug = 'teacher';
    } else if (regPosition === 'executive') {
      posText = 'ผู้บริหารสถานศึกษา';
      defaultRoleSlug = 'director';
    } else {
      posText = 'บุคลากรทางการศึกษา';
      defaultRoleSlug = 'staff';
    }

    const generatedEmail = regEmail.trim() || `${sch.code}.${defaultRoleSlug}@sesao1-school.go.th`;

    const newUser = {
      name: regName.trim(),
      phone: regPhone.trim(),
      position: regPosition,
      positionText: posText,
      academicPosition: regPositionText.trim() || (regPosition === 'teacher' ? 'ครูผู้กำกับลูกเสือ' : regPosition === 'executive' ? 'ผู้อำนวยการ/หัวหน้าหน่วยงาน' : 'เจ้าหน้าที่สนับสนุน'),
      schoolId: sch.id,
      schoolName: sch.name,
      email: generatedEmail,
      citizenId: regCitizenId.trim(),
      password: regPassword.trim(),
      role: 'school'
    };

    const users = getRegisteredUsers();
    if (users.some(u => u.citizenId === newUser.citizenId)) {
      alert('มีผู้ใช้งานที่ลงทะเบียนด้วยหมายเลขบัตรประชาชนนี้แล้วในระบบ');
      return;
    }
    if (users.some(u => u.name === newUser.name)) {
      alert('มีผู้ใช้งานที่ลงทะเบียนด้วยชื่อนี้แล้วในระบบ');
      return;
    }

    const updatedUsers = [...users, newUser];
    saveRegisteredUsers(updatedUsers);
    setRegisteredUsers(updatedUsers);

    const credentials = getUserCredentials();
    let certNo = '-';
    let approvedDate = '-';
    if (regWoodbadge !== 'ไม่มีคุณวุฒิ') {
      const year = 2560 + Math.floor(Math.random() * 9);
      const runningNo = String(Math.floor(Math.random() * 900) + 100);
      certNo = `วบ. ${year}-${runningNo}`;
      approvedDate = `12 มิ.ย. ${year - 543}`;
    }

    credentials[newUser.name] = {
      name: newUser.name,
      beads: regWoodbadge,
      certNo: certNo,
      approvedDate: approvedDate
    };
    saveUserCredentials(credentials);

    setSelectedSchoolId(newUser.schoolId);
    setSchoolContactName(newUser.name);
    setSchoolContactPhone(newUser.phone);

    confetti({
      particleCount: 80,
      spread: 80,
      origin: { y: 0.8 }
    });

    alert('ลงทะเบียนบัญชีสำหรับ สพม.กท 1 สำเร็จ!');
    setIsRegistering(false);

    setRegName('');
    setRegPhone('');
    setRegEmail('');
    setRegPosition('teacher');
    setRegPositionText('ครู');
    setRegWoodbadge('ไม่มีคุณวุฒิ');
    setRegCitizenId('');
    setRegPassword('');
  };

  const resetFormModal = () => {
    setEditingForm(null);
    setFormCode('');
    setFormName('');
    setFormDesc('');
    setFormFormat('PDF');
    setFormSize('');
    setFormFileData('');
    setFormFileName('');
    setShowFormModal(false);
  };

  const handleOpenEditForm = (form) => {
    setEditingForm(form);
    setFormCode(form.code);
    setFormName(form.name);
    setFormDesc(form.desc);
    setFormFormat(form.format);
    setFormSize(form.size);
    setFormFileData(form.fileData || '');
    setFormFileName(form.fileName || '');
    setShowFormModal(true);
  };

  const handleFormFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const ext = file.name.split('.').pop().toUpperCase();
    setFormFormat(ext || 'PDF');

    const sizeInMB = file.size / (1024 * 1024);
    let sizeText = '';
    if (sizeInMB >= 0.1) {
      sizeText = `${sizeInMB.toFixed(1)} MB`;
    } else {
      sizeText = `${(file.size / 1024).toFixed(0)} KB`;
    }
    setFormSize(sizeText);
    setFormFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      setFormFileData(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveForm = (e) => {
    e.preventDefault();
    if (!formCode.trim() || !formName.trim() || !formDesc.trim()) {
      alert('กรุณากรอกข้อมูลรหัส ชื่อ และคำอธิบายแบบฟอร์มให้ครบถ้วน');
      return;
    }

    let updatedForms;
    if (editingForm) {
      updatedForms = forms.map(f => f.id === editingForm.id ? {
        ...f,
        code: formCode.trim(),
        name: formName.trim(),
        desc: formDesc.trim(),
        format: formFormat,
        size: formSize || f.size,
        fileData: formFileData || f.fileData,
        fileName: formFileName || f.fileName
      } : f);
      alert('แก้ไขข้อมูลแบบฟอร์มสำเร็จ');
    } else {
      const newForm = {
        id: `form-${Date.now()}`,
        code: formCode.trim(),
        name: formName.trim(),
        desc: formDesc.trim(),
        format: formFormat,
        size: formSize || '0 KB',
        fileData: formFileData,
        fileName: formFileName
      };
      updatedForms = [...forms, newForm];
      alert('เพิ่มแบบฟอร์มใหม่สำเร็จ');
    }

    saveStandardForms(updatedForms);
    setForms(updatedForms);
    resetFormModal();
  };

  const handleDeleteForm = (id, formName) => {
    if (confirm(`คุณต้องการลบแบบฟอร์ม "${formName}" ใช่หรือไม่?`)) {
      const updatedForms = forms.filter(f => f.id !== id);
      saveStandardForms(updatedForms);
      setForms(updatedForms);
      alert('ลบแบบฟอร์มสำเร็จ');
    }
  };

  const handleDownloadForm = (form) => {
    if (form.fileData) {
      const link = document.createElement('a');
      link.href = form.fileData;
      link.download = form.fileName || `${form.code}_${form.name}.${form.format.toLowerCase()}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      alert(`ดาวน์โหลดแบบฟอร์ม ${form.code}: ${form.name}`);
    }
  };

  const handleUserCertUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const sizeInMB = file.size / (1024 * 1024);
    let sizeText = '';
    if (sizeInMB >= 0.1) {
      sizeText = `${sizeInMB.toFixed(1)} MB`;
    } else {
      sizeText = `${(file.size / 1024).toFixed(0)} KB`;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      const originalName = file.name;

      const credentials = getUserCredentials();
      const currentCred = credentials[user.name] || { beads: 'ไม่มีคุณวุฒิ', certNo: '-', approvedDate: '-' };
      const updatedCred = {
        ...currentCred,
        certificateFile: dataUrl,
        certificateFileName: originalName,
        certificateFileSize: sizeText
      };
      
      credentials[user.name] = updatedCred;
      saveUserCredentials(credentials);
      setUserCred(updatedCred);
      alert('อัปโหลดวุฒิบัตรสำเร็จ!');
    };
    reader.readAsDataURL(file);
  };

  const handleAddSchool = (e) => {
    e.preventDefault();
    if (!newSchoolName.trim() || !newSchoolCode.trim()) {
      alert('กรุณากรอกชื่อและรหัสโรงเรียนให้ครบถ้วน');
      return;
    }

    if (schools.some(s => s.name === newSchoolName.trim())) {
      alert('มีโรงเรียนชื่อนี้อยู่ในระบบแล้ว');
      return;
    }
    if (schools.some(s => s.code === newSchoolCode.trim())) {
      alert('มีรหัสโรงเรียนนี้อยู่ในระบบแล้ว');
      return;
    }

    const newSch = {
      id: `sch-${schools.length + 1}`,
      name: newSchoolName.trim(),
      code: newSchoolCode.trim(),
      district: newSchoolDistrict
    };

    const updated = [...schools, newSch];
    saveSchools(updated);
    setSchools(updated);
    setNewSchoolName('');
    setNewSchoolCode('');

    confetti({
      particleCount: 30,
      spread: 40,
      origin: { y: 0.8 }
    });
    alert('เพิ่มข้อมูลโรงเรียนสำเร็จ!');
  };

  const handleAddAgency = (e) => {
    e.preventDefault();
    if (!newAgencyName.trim()) {
      alert('กรุณากรอกชื่อหน่วยงาน');
      return;
    }

    if (agencies.includes(newAgencyName.trim())) {
      alert('มีหน่วยงานนี้อยู่ในระบบแล้ว');
      return;
    }

    const updated = [...agencies, newAgencyName.trim()];
    saveAgencies(updated);
    setAgencies(updated);
    setNewAgencyName('');

    confetti({
      particleCount: 30,
      spread: 40,
      origin: { y: 0.8 }
    });
    alert('เพิ่มข้อมูลหน่วยงานสำเร็จ!');
  };

  const handleAddPosition = (e) => {
    e.preventDefault();
    if (!newPositionName.trim()) {
      alert('กรุณากรอกชื่อตำแหน่ง');
      return;
    }

    if (positions.includes(newPositionName.trim())) {
      alert('มีตำแหน่งนี้อยู่ในระบบแล้ว');
      return;
    }

    const updated = [...positions, newPositionName.trim()];
    savePositions(updated);
    setPositions(updated);
    setNewPositionName('');

    confetti({
      particleCount: 30,
      spread: 40,
      origin: { y: 0.8 }
    });
    alert('เพิ่มข้อมูลตำแหน่งสำเร็จ!');
  };

  const handleDeleteSchool = (id) => {
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลโรงเรียนนี้?')) {
      const updated = schools.filter(s => s.id !== id);
      saveSchools(updated);
      setSchools(updated);
      alert('ลบข้อมูลโรงเรียนสำเร็จ!');
    }
  };

  const handleDeleteAgency = (agencyName) => {
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลหน่วยงานนี้?')) {
      const updated = agencies.filter(a => a !== agencyName);
      saveAgencies(updated);
      setAgencies(updated);
      alert('ลบข้อมูลหน่วยงานสำเร็จ!');
    }
  };

  const handleDeletePosition = (positionName) => {
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลตำแหน่งนี้?')) {
      const updated = positions.filter(p => p !== positionName);
      savePositions(updated);
      setPositions(updated);
      alert('ลบข้อมูลตำแหน่งสำเร็จ!');
    }
  };

  const handleStartEditUser = (u) => {
    setEditingUser(u);
    setEditUserName(u.name);
    setEditUserPhone(u.phone);
    setEditUserEmail(u.email);
    setEditUserPosition(u.position);
    const posVal = u.academicPosition || u.positionText;
    setEditUserPositionText(posVal);
    setEditUserSchoolId(u.schoolId);

    const standards = OFFICIAL_POSITIONS[u.position] || [];
    const isCustom = !standards.includes(posVal);
    setIsCustomEditPosition(isCustom);

    const credentials = getUserCredentials();
    const cred = credentials[u.name] || { beads: 'ไม่มีคุณวุฒิ', certNo: '-', approvedDate: '-' };
    setEditUserBeads(cred.beads);
    setEditUserCertNo(cred.certNo);
    setEditUserApprovedDate(cred.approvedDate);
    setEditUserCitizenId(u.citizenId || '');
    setEditUserPassword(u.password || '');
    setEditUserRole(u.role || 'school');
  };

  const handleSaveUserEdit = (e) => {
    e.preventDefault();
    if (!editUserName.trim() || !editUserPhone.trim() || !editUserEmail.trim()) {
      alert('กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน');
      return;
    }

    if (!editUserCitizenId.trim() || editUserCitizenId.trim().length !== 13) {
      alert('กรุณากรอกหมายเลขบัตรประชาชนให้ครบ 13 หลัก');
      return;
    }

    if (!editUserPassword.trim() || editUserPassword.trim().length < 4) {
      alert('กรุณากรอกรหัสผ่านอย่างน้อย 4 ตัวอักษร');
      return;
    }

    const originalName = editingUser.name;
    const newName = editUserName.trim();
    const originalCitizenId = editingUser.citizenId;

    if (newName !== originalName && registeredUsers.some(u => u.name === newName)) {
      alert('มีผู้ใช้งานชื่อนี้อยู่ในระบบแล้ว');
      return;
    }

    if (editUserCitizenId.trim() !== originalCitizenId && registeredUsers.some(u => u.citizenId === editUserCitizenId.trim())) {
      alert('มีผู้ใช้งานที่ลงทะเบียนด้วยหมายเลขบัตรประชาชนนี้แล้วในระบบ');
      return;
    }

    const sch = schools.find(s => s.id === editUserSchoolId);
    const updatedUsers = registeredUsers.map(u => {
      if (u.name === originalName) {
        let posText = '';
        if (editUserPosition === 'teacher') posText = 'ครู';
        else if (editUserPosition === 'executive') posText = 'ผู้บริหารสถานศึกษา';
        else posText = 'บุคลากรทางการศึกษา';

        return {
          ...u,
          name: newName,
          phone: editUserPhone.trim(),
          email: editUserEmail.trim(),
          position: editUserPosition,
          positionText: posText,
          academicPosition: editUserPositionText.trim(),
          schoolId: editUserSchoolId,
          schoolName: sch ? sch.name : u.schoolName,
          citizenId: editUserCitizenId.trim(),
          password: editUserPassword.trim(),
          role: editUserRole
        };
      }
      return u;
    });

    saveRegisteredUsers(updatedUsers);
    setRegisteredUsers(updatedUsers);

    // Sync Credentials mapping
    const credentials = getUserCredentials();
    if (newName !== originalName) {
      delete credentials[originalName];
    }
    credentials[newName] = {
      name: newName,
      beads: editUserBeads,
      certNo: editUserCertNo,
      approvedDate: editUserApprovedDate
    };
    saveUserCredentials(credentials);

    // Sync session if matching
    if (user && user.role === 'school' && user.name === originalName) {
      setUser({
        ...user,
        name: newName,
        email: editUserEmail.trim(),
        position: editUserPosition,
        positionText: editUserPosition === 'teacher' ? 'ครู' : editUserPosition === 'executive' ? 'ผู้บริหารสถานศึกษา' : 'บุคลากรทางการศึกษา',
        schoolId: editUserSchoolId,
        schoolName: sch ? sch.name : user.schoolName
      });
      setUserCred({
        beads: editUserBeads,
        certNo: editUserCertNo,
        approvedDate: editUserApprovedDate
      });
    }

    setEditingUser(null);
    alert('แก้ไขข้อมูลผู้ใช้งานสำเร็จ!');
  };

  const handleDeleteUser = (userName) => {
    if (confirm(`คุณแน่ใจหรือไม่ว่าต้องการลบผู้ใช้งาน "${userName}" ออกจากระบบ?`)) {
      const updated = registeredUsers.filter(u => u.name !== userName);
      saveRegisteredUsers(updated);
      setRegisteredUsers(updated);

      const credentials = getUserCredentials();
      delete credentials[userName];
      saveUserCredentials(credentials);

      alert('ลบข้อมูลผู้ใช้งานสำเร็จ!');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setWizardStep(1);
    setActiveTab('dashboard');
    setShowProfileDropdown(false);
  };

  const handleExportBackup = () => {
    try {
      const keys = [
        'scout_connect_standard_forms',
        'scout_connect_documents',
        'scout_connect_registrations',
        'scout_connect_medals',
        'scout_connect_credentials',
        'scout_connect_registered_users',
        'scout_connect_schools',
        'scout_connect_agencies',
        'scout_connect_positions'
      ];
      const backupData = {};
      keys.forEach(k => {
        const val = localStorage.getItem(k);
        if (val !== null) {
          try {
            backupData[k] = JSON.parse(val);
          } catch(e) {
            backupData[k] = val;
          }
        }
      });

      const jsonStr = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `scout_connect_backup_${new Date().toISOString().slice(0,10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      alert('เกิดข้อผิดพลาดในการสำรองข้อมูล');
    }
  };

  const handleImportBackup = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        const keys = [
          'scout_connect_standard_forms',
          'scout_connect_documents',
          'scout_connect_registrations',
          'scout_connect_medals',
          'scout_connect_credentials',
          'scout_connect_registered_users',
          'scout_connect_schools',
          'scout_connect_agencies',
          'scout_connect_positions'
        ];

        const hasSomeKeys = keys.some(k => k in data);
        if (!hasSomeKeys) {
          alert('ไฟล์สำรองข้อมูลไม่ถูกต้อง กรุณาเลือกไฟล์สำรองที่สร้างจากระบบนี้');
          return;
        }

        if (confirm('คุณต้องการนำเข้าข้อมูลนี้ใช่หรือไม่? การนำเข้าจะเขียนทับข้อมูลทั้งหมดในระบบปัจจุบัน')) {
          keys.forEach(k => {
            if (k in data) {
              const val = data[k];
              localStorage.setItem(k, typeof val === 'string' ? val : JSON.stringify(val));
            }
          });
          alert('นำเข้าข้อมูลสำเร็จ! ระบบจะทำการรีโหลดหน้าเว็บเพื่อแสดงข้อมูลใหม่');
          window.location.reload();
        }
      } catch (err) {
        console.error(err);
        alert('เกิดข้อผิดพลาดในการอ่านไฟล์สำรองข้อมูล');
      }
    };
    reader.readAsText(file);
  };

  // Calculations for СЛช.11
  const breakdown = calculateBreakdown({
    scoutSamrong: docInputs.scoutSamrong,
    scoutSamarn: docInputs.scoutSamarn,
    scoutSamarnRunYai: docInputs.scoutSamarnRunYai,
    scoutWisamarn: docInputs.scoutWisamarn,
    leadersAnnual: docInputs.leadersAnnual,
    leadersLifetime: docInputs.leadersLifetime,
    officialsLifetime: docInputs.officialsLifetime
  });

  // PromptPay payloads
  const promptPayPayload = generatePromptPayPayload(BANK_INFO.promptpayId, breakdown.netAmount);
  const coursePromptPayPayload = selectedCourse ? generatePromptPayPayload(BANK_INFO.promptpayId, selectedCourse.fee) : '';

  // File Upload handler
  const handleFileChange = (e, fileType) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (fileType === 'slip') {
          setDocInputs(prev => ({
            ...prev,
            slipFile: file,
            slipName: file.name,
            slipPreview: reader.result
          }));
        } else if (fileType === 'course_slip') {
          setCourseSlipName(file.name);
          setCourseSlipPreview(reader.result);
        } else if (fileType === 'portfolio') {
          setMedalInputs(prev => ({
            ...prev,
            portfolioName: file.name,
            portfolioPreview: reader.result
          }));
        } else {
          setDocInputs(prev => ({
            ...prev,
            uploadedPdfName: file.name,
            uploadedPdfPreview: reader.result
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCampFileChange = (e, docKey) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setDocInputs(prev => ({
          ...prev,
          campDocs: {
            ...prev.campDocs,
            [docKey]: {
              name: file.name,
              preview: reader.result
            }
          }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // E-Doc Stepper wizard
  const handleNextStep = () => {
    if (wizardStep === 1) {
      if (!docInputs.directorName || !docInputs.senderName || !docInputs.senderPhone || !docInputs.senderEmail) {
        alert('กรุณากรอกข้อมูลผู้ยื่นคำขอและผู้บริหารโรงเรียนให้ครบถ้วน');
        return;
      }
    }
    setWizardStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    setWizardStep(prev => prev - 1);
  };

  const toThaiNumeral = (str) => {
    if (str === null || str === undefined) return '';
    const thaiNumerals = ['๐', '๑', '๒', '๓', '๔', '๕', '๖', '๗', '๘', '๙'];
    return str.toString().replace(/[0-9]/g, match => thaiNumerals[match]);
  };

  const generateAdminCoverLetterDocx = async (req) => {
    alert("ระบบกำลังสร้างเอกสาร Word (Docx) หนังสือนำส่งจากเขตพื้นที่ โปรดรอสักครู่...");
    try {
      const response = await fetch('/templates/template_generalschooladmin.docx?v=1');
      const blob = await response.blob();
      const arrayBuffer = await blob.arrayBuffer();

      const zip = new PizZip(arrayBuffer);
      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
      });

      const toThaiNumerals = (str) => {
        if (typeof str !== 'string') str = String(str || '');
        const thaiNums = ['๐', '๑', '๒', '๓', '๔', '๕', '๖', '๗', '๘', '๙'];
        return str.replace(/[0-9]/g, (match) => thaiNums[match]);
      };

      let commandersList = '';
      if (req.commanders && req.commanders.length > 0) {
        commandersList = req.commanders.map((cmd, idx) => {
          const thaiNum = toThaiNumerals((idx + 1).toString());
          return `\t\t${thaiNum}. ${cmd.name || '.......'} \tตำแหน่ง ${cmd.positionLevel || cmd.position || '.......'}`;
        }).join('\n');
      }

      // Generate dynamic body text based on req
      const countSchoolDir = (req.commanders || []).filter(c => c.positionLevel === 'ผู้อำนวยการลูกเสือโรงเรียน').length;
      const countDeputySchoolDir = (req.commanders || []).filter(c => c.positionLevel === 'รองผู้อำนวยการลูกเสือโรงเรียน').length;
      const countGroup = (req.commanders || []).filter(c => c.positionLevel?.includes('ผู้กำกับกลุ่ม') && !c.positionLevel?.includes('รอง')).length;
      const countDeputyGroup = (req.commanders || []).filter(c => c.positionLevel?.includes('รองผู้กำกับกลุ่ม')).length;
      const countUnit = (req.commanders || []).filter(c => c.positionLevel?.includes('ผู้กำกับกอง') && !c.positionLevel?.includes('รอง')).length;
      const countDeputyUnit = (req.commanders || []).filter(c => c.positionLevel?.includes('รองผู้กำกับกอง')).length;
      
      const parts = [];
      if (countSchoolDir > 0) parts.push(`ผู้อำนวยการลูกเสือโรงเรียน จำนวน ${countSchoolDir} คน`);
      if (countDeputySchoolDir > 0) parts.push(`รองผู้อำนวยการลูกเสือโรงเรียน จำนวน ${countDeputySchoolDir} คน`);
      if (countGroup > 0) parts.push(`ผู้กำกับกลุ่มลูกเสือ จำนวน ${countGroup} คน`);
      if (countDeputyGroup > 0) parts.push(`รองผู้กำกับกลุ่มลูกเสือ จำนวน ${countDeputyGroup} คน`);
      if (countUnit > 0) parts.push(`ผู้กำกับกองลูกเสือ จำนวน ${countUnit} คน`);
      if (countDeputyUnit > 0) parts.push(`รองผู้กำกับกองลูกเสือ จำนวน ${countDeputyUnit} คน`);
      
      let composedString = "";
      if (parts.length > 0) {
        if (parts.length === 1) {
          composedString = parts[0];
        } else {
          const lastPart = parts.pop();
          composedString = parts.join(' ') + ' และ' + lastPart;
        }
      }
      
      const schoolNameStr = req.schoolName ? req.schoolName.replace(/^โรงเรียน/, '') : '.......';
      // req might not have groups array directly if it's the mock format, so we check units
      const numGroups = req.requestGroup ? 1 : 0;
      const dynamicBody = `ด้วยโรงเรียน${schoolNameStr} มีความประสงค์ขออนุมัติ ขอตั้งกลุ่มลูกเสือ จำนวน ${numGroups} กลุ่ม กองลูกเสือ จำนวน ${req.unitsRequest?.length || 0} กอง และแต่งตั้งผู้บังคับบัญชาลูกเสือ จำนวน ${req.commanders?.length || 0} คน ${composedString ? `ประกอบด้วย ${composedString}` : ''} เพื่อให้การดำเนินงานกิจการลูกเสือเป็นไปอย่างถูกต้องตามระเบียบ ดังนี้`;

      const numSalacha1 = numGroups + (req.unitsRequest?.length || 0);
      const numSalacha2 = req.commanders?.length || 0;
      const numCommanders = req.commanders?.length || 0;
      const dynamicAttachment = `1. สลช.1\t\t\t\t\tจำนวน ${numSalacha1 || '.....'} ชุด\n2. สลช.2\t\t\t\t\tจำนวน ${numSalacha2 || '.....'} ชุด\n3. สำเนาใบวุฒิบัตร\t\t\tจำนวน ${numCommanders || '.....'} ชุด`;

      doc.render({
        'เลขที่หนังสือโรงเรียน': '',
        'วันที่': '',
        'ชื่อเรื่อง': toThaiNumerals(`ขออนุมัติจัดตั้งกลุ่ม/กอง และแต่งตั้งผู้บังคับบัญชาลูกเสือ โรงเรียน${schoolNameStr}`),
        'เนื้อหา': toThaiNumerals(dynamicBody),
        'รายชื่อผู้บังคับบัญชา': commandersList,
        'เอกสารแนบ': toThaiNumerals(dynamicAttachment),
        'ที่อยู่โรงเรียน': '',
        'ชื่อผู้รับผิดชอบ': ''
      });

      const out = doc.getZip().generate({
        type: 'blob',
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      saveAs(out, `SESAO1_Endorsement_${req.schoolId}.docx`);
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการสร้างเอกสาร: " + err.message);
    }
  };

  const getDynamicBodyText = () => {
    const countSchoolDir = groupSetupData.commanders.filter(c => c.positionLevel === 'ผู้อำนวยการลูกเสือโรงเรียน').length;
    const countDeputySchoolDir = groupSetupData.commanders.filter(c => c.positionLevel === 'รองผู้อำนวยการลูกเสือโรงเรียน').length;
    const countGroup = groupSetupData.commanders.filter(c => c.positionLevel?.includes('ผู้กำกับกลุ่ม') && !c.positionLevel?.includes('รอง')).length;
    const countDeputyGroup = groupSetupData.commanders.filter(c => c.positionLevel?.includes('รองผู้กำกับกลุ่ม')).length;
    const countUnit = groupSetupData.commanders.filter(c => c.positionLevel?.includes('ผู้กำกับกอง') && !c.positionLevel?.includes('รอง')).length;
    const countDeputyUnit = groupSetupData.commanders.filter(c => c.positionLevel?.includes('รองผู้กำกับกอง')).length;
    
    const parts = [];
    if (countSchoolDir > 0) parts.push(`ผู้อำนวยการลูกเสือโรงเรียน จำนวน ${countSchoolDir} คน`);
    if (countDeputySchoolDir > 0) parts.push(`รองผู้อำนวยการลูกเสือโรงเรียน จำนวน ${countDeputySchoolDir} คน`);
    if (countGroup > 0) parts.push(`ผู้กำกับกลุ่มลูกเสือ จำนวน ${countGroup} คน`);
    if (countDeputyGroup > 0) parts.push(`รองผู้กำกับกลุ่มลูกเสือ จำนวน ${countDeputyGroup} คน`);
    if (countUnit > 0) parts.push(`ผู้กำกับกองลูกเสือ จำนวน ${countUnit} คน`);
    if (countDeputyUnit > 0) parts.push(`รองผู้กำกับกองลูกเสือ จำนวน ${countDeputyUnit} คน`);
    
    let composedString = "";
    if (parts.length > 0) {
      if (parts.length === 1) {
        composedString = parts[0];
      } else {
        const lastPart = parts.pop();
        composedString = parts.join(' ') + ' และ' + lastPart;
      }
    }
    
    const schoolName = user?.schoolName ? user.schoolName.replace(/^โรงเรียน/, '') : '.......';
    
    return `ด้วยโรงเรียน${schoolName} มีความประสงค์ขออนุมัติ ขอตั้งกลุ่มลูกเสือ จำนวน ${groupSetupData.requestGroup ? (groupSetupData.groups?.length || 1) : 0} กลุ่ม กองลูกเสือ จำนวน ${groupSetupData.units?.length || 0} กอง และแต่งตั้งผู้บังคับบัญชาลูกเสือ จำนวน ${groupSetupData.commanders?.length || 0} คน ${composedString ? `ประกอบด้วย ${composedString}` : ''} เพื่อให้การดำเนินงานกิจการลูกเสือเป็นไปอย่างถูกต้องตามระเบียบ ดังนี้`;
  };

  const getDynamicAttachmentText = () => {
    const numSalacha1 = (groupSetupData.requestGroup ? 1 : 0) + (groupSetupData.units?.length || 0);
    const numSalacha2 = groupSetupData.commanders?.length || 0;
    const numCommanders = groupSetupData.commanders?.length || 0;
    return `1. สลช.1\t\t\t\t\tจำนวน ${numSalacha1 || '.....'} ชุด\n2. สลช.2\t\t\t\t\tจำนวน ${numSalacha2 || '.....'} ชุด\n3. สำเนาใบวุฒิบัตร\t\t\tจำนวน ${numCommanders || '.....'} ชุด`;
  };

  const generateWordDocument = async () => {
    setIsGeneratingWord(true);
    try {
      const response = await fetch('/templates/template_general.docx?v=2');
      const blob = await response.blob();
      const arrayBuffer = await blob.arrayBuffer();

      const zip = new PizZip(arrayBuffer);
      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
      });

      const toThaiNumerals = (str) => {
        if (typeof str !== 'string') str = String(str || '');
        const thaiNums = ['๐', '๑', '๒', '๓', '๔', '๕', '๖', '๗', '๘', '๙'];
        return str.replace(/[0-9]/g, (match) => thaiNums[match]);
      };

      let commandersList = '';
      if (groupSetupData.commanders && groupSetupData.commanders.length > 0) {
        commandersList = groupSetupData.commanders.map((cmd, idx) => {
          const thaiNum = toThaiNumerals((idx + 1).toString());
          return `\t\t${thaiNum}. ${cmd.name || '.......'} \tตำแหน่ง ${cmd.positionLevel || cmd.position || '.......'}`;
        }).join('\n');
      }

      doc.render({
        // Original variables
        office: toThaiNumerals(schoolProfileInputs.docOffice || 'กลุ่มบริหารงานวิชาการ'),
        number: toThaiNumerals(schoolProfileInputs.docNumber || ''),
        date: toThaiNumerals(schoolProfileInputs.docDate || ''),
        subject: toThaiNumerals(schoolProfileInputs.docSubject || ''),
        head: toThaiNumerals(schoolProfileInputs.docHead || ''),
        body_text: toThaiNumerals(schoolProfileInputs.docBody || getDynamicBodyText()),
        address: toThaiNumerals(schoolProfileInputs.docAddress || schoolProfileInputs.address || ''),
        attachment: toThaiNumerals(schoolProfileInputs.docAttachment || getDynamicAttachmentText()),
        'ชื่อผอ.โรงเรียน': toThaiNumerals(schoolProfileInputs.directorName || ''),
        'ชื่อโรงเรียน': toThaiNumerals(schoolProfileInputs.troopName || ''),
        
        // New variables from user template
        'เลขที่หนังสือโรงเรียน': toThaiNumerals(schoolProfileInputs.docNumber || ''),
        'วันที่': toThaiNumerals(schoolProfileInputs.docDate || ''),
        'ชื่อเรื่อง': toThaiNumerals(schoolProfileInputs.docSubject || ''),
        'เนื้อหา': toThaiNumerals(schoolProfileInputs.docBody || getDynamicBodyText()),
        'รายชื่อผู้บังคับบัญชา': commandersList,
        'เอกสารแนบ': toThaiNumerals(schoolProfileInputs.docAttachment || getDynamicAttachmentText()),
        'ที่อยู่โรงเรียน': toThaiNumerals(schoolProfileInputs.docAddress || schoolProfileInputs.address || ''),
        'ชื่อผู้รับผิดชอบ': toThaiNumerals(schoolProfileInputs.directorName || '')
      });

      const out = doc.getZip().generate({
        type: 'blob',
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });

      saveAs(out, 'หนังสือนำส่ง_' + (user?.schoolId || '') + '.docx');
      alert('ดาวน์โหลดไฟล์ Word สำเร็จ!');
    } catch (error) {
      console.error('Error generating Word doc:', error);
      alert('เกิดข้อผิดพลาดในการสร้างไฟล์ Word โปรดตรวจสอบว่ามีไฟล์แม่แบบ (template_general.docx) อยู่ในระบบ');
    } finally {
      setIsGeneratingWord(false);
    }
  };

  const generateGroupSetupPDF = async () => {
    setIsGeneratingGroupPDF(true);
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageHeight = pdf.internal.pageSize.getHeight();
      const pdfWidth = pdf.internal.pageSize.getWidth();
      let isFirstPage = true;

      const addPdfPage = async (elementId) => {
        const el = document.getElementById(elementId);
        if (!el) return;
        if (!isFirstPage) pdf.addPage();
        isFirstPage = false;
        
        const pdfContainer = document.createElement('div');
        pdfContainer.style.position = 'absolute';
        pdfContainer.style.top = '-9999px';
        pdfContainer.style.left = '-9999px';
        pdfContainer.style.width = '210mm';
        pdfContainer.style.backgroundColor = 'white';
        
        const clone = el.cloneNode(true);
        clone.style.display = 'block';
        pdfContainer.appendChild(clone);
        document.body.appendChild(pdfContainer);

        const walkDom = (node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            try {
              const style = window.getComputedStyle(node);
              if (style) {
                const colorProps = ['color', 'backgroundColor', 'borderColor', 'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor'];
                colorProps.forEach(prop => {
                  const val = style.getPropertyValue ? style.getPropertyValue(prop.replace(/[A-Z]/g, m => "-" + m.toLowerCase())) : style[prop];
                  if (val && typeof val === 'string' && (val.includes('lab(') || val.includes('oklch('))) {
                    if (prop === 'color' && node.classList.contains('text-blue-900')) {
                      node.style[prop] = '#1e3a8a';
                    } else if (prop.includes('border')) {
                      node.style[prop] = '#000000';
                    } else if (prop === 'backgroundColor' && node.classList.contains('bg-black')) {
                      node.style[prop] = '#000000';
                    } else if (prop === 'color') {
                      node.style[prop] = '#000000';
                    }
                  }
                });
                if (style.textRendering === 'optimizeLegibility') node.style.textRendering = 'auto';
                if (style.textUnderlinePosition === 'from-font') node.style.textUnderlinePosition = 'auto';
              }
            } catch (e) {
              console.warn("walkDom style error", e);
            }
          }
          let child = node.firstChild;
          while (child) {
            walkDom(child);
            child = child.nextSibling;
          }
        };
        walkDom(clone);

        const canvas = await html2canvas(clone, { scale: 2, useCORS: true, logging: false });
        document.body.removeChild(pdfContainer);

        const margin = 5; // 0.5 cm = 5 mm
        const maxW = 210 - (margin * 2);
        const maxH = 297 - (margin * 2);

        let finalWidth = maxW;
        let finalHeight = (canvas.height * finalWidth) / canvas.width;
        let xOffset = margin;
        let yOffset = margin;

        if (finalHeight > maxH) {
          finalHeight = maxH;
          finalWidth = (canvas.width * finalHeight) / canvas.height;
          xOffset = (210 - finalWidth) / 2;
        }

        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', xOffset, yOffset, finalWidth, finalHeight);
      };

      // 1. Render สลช.1 for Groups
      if (groupSetupData.requestGroup) {
        const groupCount = Math.max(1, groupSetupData.groups?.length || 0);
        for (let i = 0; i < groupCount; i++) {
          await addPdfPage('group-setup-slc1-group-' + i);
        }
      }

      // 2. Render สลช.1 for Troops
      if (groupSetupData.units && groupSetupData.units.length > 0) {
        for (let i = 0; i < groupSetupData.units.length; i++) {
          await addPdfPage('group-setup-slc1-troop-' + i);
        }
      }

      // 3. Render สลช.2 for each commander
      for (let i = 0; i < groupSetupData.commanders.length; i++) {
        await addPdfPage('group-setup-slc2-' + i);
      }

      pdf.save('Group_Setup_Documents_' + user.schoolId + '.pdf');
      setIsGeneratingGroupPDF(false);
      
      setTimeout(() => {
        alert("สร้างเอกสาร PDF สำเร็จแล้ว! กรุณานำไปพิมพ์และให้ผู้เกี่ยวข้องลงนาม");
      }, 100);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('เกิดข้อผิดพลาดในการสร้างเอกสาร PDF กรุณาลองใหม่อีกครั้ง');
      setIsGeneratingGroupPDF(false);
    }
  };

  const downloadPersonnelExcelTemplate = () => {
    const ws = XLSX.utils.json_to_sheet([{
      'ลำดับ': 1,
      'ชื่อ-สกุล': 'นายตัวอย่าง นามสกุล',
      'เลขประจำตัวประชาชน': '1234567890123',
      'ประเภท (รายปี/ตลอดชีพ)': 'รายปี',
      'หมายเหตุ': ''
    }]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "บุคลากรทางการลูกเสือ");
    XLSX.writeFile(wb, "template_personnel.xlsx");
  };

  const handleUploadPersonnelExcel = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        
        const newPersonnel = data.map((row, index) => {
          const typeStr = (row['ประเภท (รายปี/ตลอดชีพ)'] || '').toString().trim();
          const isLifetime = typeStr === 'ตลอดชีพ';
          return {
            id: Date.now() + index,
            name: row['ชื่อ-สกุล'] || '',
            idCard: row['เลขประจำตัวประชาชน'] || '',
            type: isLifetime ? 'ตลอดชีพ' : 'รายปี',
            amount: isLifetime ? 300 : 30,
            note: row['หมายเหตุ'] || ''
          };
        }).filter(p => p.name !== '');

        if (newPersonnel.length > 0) {
          setScoutPersonnelList(prev => [...prev, ...newPersonnel]);
        }
      } catch (err) {
        console.error("Error reading excel:", err);
        alert("เกิดข้อผิดพลาดในการอ่านไฟล์ Excel");
      }
      e.target.value = null; // reset input
    };
    reader.readAsBinaryString(file);
  };

  const downloadScoutExcelTemplate = () => {
    const ws = XLSX.utils.json_to_sheet([{
      'ลำดับ': 1,
      'ชื่อ-สกุล': 'ด.ช.ตัวอย่าง นามสกุล',
      'เลขประจำตัวประชาชน': '1234567890123',
      'หมายเหตุ': ''
    }]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "รายชื่อลูกเสือ");
    XLSX.writeFile(wb, "template_scout.xlsx");
  };

  const handleUploadScoutExcel = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        
        const newScouts = data.map((row, index) => {
          return {
            id: Date.now() + index,
            name: row['ชื่อ-สกุล'] || '',
            idCard: row['เลขประจำตัวประชาชน'] || '',
            amount: 5,
            note: row['หมายเหตุ'] || ''
          };
        }).filter(s => s.name !== '');

        if (newScouts.length > 0) {
          setScoutsList(prev => [...prev, ...newScouts]);
        }
      } catch (err) {
        console.error("Error reading excel:", err);
        alert("เกิดข้อผิดพลาดในการอ่านไฟล์ Excel");
      }
      e.target.value = null; // reset input
    };
    reader.readAsBinaryString(file);
  };

  const generateFeeReportPDF = async () => {
    setIsGeneratingGroupPDF(true); // Using same loading state
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const addPdfPage = async (elementId, isFirstPage = false) => {
        try {
          const element = document.getElementById(elementId);
          if (!element) {
            console.error(`Element not found: ${elementId}`);
            return;
          }
          
          if (!isFirstPage) pdf.addPage();
          
          const pdfContainer = document.createElement('div');
          pdfContainer.style.position = 'absolute';
          pdfContainer.style.top = '-9999px';
          pdfContainer.style.left = '-9999px';
          pdfContainer.style.width = '210mm';
          pdfContainer.style.backgroundColor = 'white';
          
          const clone = element.cloneNode(true);
          clone.style.display = 'block';
          pdfContainer.appendChild(clone);
          document.body.appendChild(pdfContainer);

          const canvas = await html2canvas(clone, { scale: 2, useCORS: true, logging: false });
          document.body.removeChild(pdfContainer);

          if (canvas.width === 0 || canvas.height === 0) {
            throw new Error(`Canvas for ${elementId} has 0x0 dimension`);
          }

          const imgData = canvas.toDataURL('image/png');
          if (imgData.length < 100) {
            throw new Error(`Generated image for ${elementId} is empty or corrupted`);
          }

          pdf.addImage(imgData, 'PNG', 0, 0, 210, 297);
        } catch (e) {
          console.error(`Error in addPdfPage for ${elementId}:`, e);
          throw new Error(`Failed to render page ${elementId}: ` + e.message);
        }
      };

      await addPdfPage('fee-report-slc11-1', true);
      await addPdfPage('fee-report-scout-table');
      await addPdfPage('fee-report-personnel-table');
      await addPdfPage('fee-report-slc11-4');

      pdf.save(`Fee_Report_SLC11_${user?.schoolId || 'Unknown'}.pdf`);
      setIsGeneratingGroupPDF(false);
      
      setTimeout(() => {
        alert("สร้างเอกสาร PDF นำส่งค่าบำรุงสำเร็จแล้ว! กรุณานำไปพิมพ์และให้ผู้เกี่ยวข้องลงนาม");
      }, 100);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('เกิดข้อผิดพลาดในการสร้างเอกสาร PDF: ' + (error.message || error));
      setIsGeneratingGroupPDF(false);
    }
  };

  const generateSLC1PDF = async () => {
    if (!slc1Ref.current) return;
    try {
      // Create a temporary clone for rendering to ensure it's fully visible and styled correctly for PDF
      const pdfContainer = document.createElement('div');
      pdfContainer.style.position = 'absolute';
      pdfContainer.style.top = '-9999px';
      pdfContainer.style.left = '-9999px';
      pdfContainer.style.width = '210mm'; // A4 width
      pdfContainer.style.backgroundColor = 'white';
      
      const clone = slc1Ref.current.cloneNode(true);
      clone.style.display = 'block'; // Unhide
      pdfContainer.appendChild(clone);
      document.body.appendChild(pdfContainer);

      const canvas = await html2canvas(clone, { 
        scale: 2, 
        useCORS: true,
        logging: false
      });
      
      document.body.removeChild(pdfContainer);

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const margin = 5; // 0.5 cm = 5 mm
      const maxW = 210 - (margin * 2);
      const maxH = 297 - (margin * 2);

      let finalWidth = maxW;
      let finalHeight = (canvas.height * finalWidth) / canvas.width;
      let xOffset = margin;
      let yOffset = margin;

      if (finalHeight > maxH) {
        finalHeight = maxH;
        finalWidth = (canvas.width * finalHeight) / canvas.height;
        xOffset = (210 - finalWidth) / 2;
      }
      
      pdf.addImage(imgData, 'PNG', xOffset, yOffset, finalWidth, finalHeight);
      pdf.save(`สลช.1_${user?.schoolName || 'Document'}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('เกิดข้อผิดพลาดในการสร้างเอกสาร PDF กรุณาลองใหม่อีกครั้ง');
    }
  };

  const generateSLC2PDF = async () => {
    if (!slc2Ref.current) return;
    try {
      // Create a temporary clone for rendering to ensure it's fully visible and styled correctly for PDF
      const pdfContainer = document.createElement('div');
      pdfContainer.style.position = 'absolute';
      pdfContainer.style.top = '-9999px';
      pdfContainer.style.left = '-9999px';
      pdfContainer.style.width = '210mm'; // A4 width
      pdfContainer.style.backgroundColor = 'white';
      
      const clone = slc2Ref.current.cloneNode(true);
      clone.style.display = 'block'; // Unhide
      pdfContainer.appendChild(clone);
      document.body.appendChild(pdfContainer);

      const canvas = await html2canvas(clone, { 
        scale: 2, 
        useCORS: true,
        logging: false
      });
      
      document.body.removeChild(pdfContainer);

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const margin = 5; // 0.5 cm = 5 mm
      const maxW = 210 - (margin * 2);
      const maxH = 297 - (margin * 2);

      let finalWidth = maxW;
      let finalHeight = (canvas.height * finalWidth) / canvas.width;
      let xOffset = margin;
      let yOffset = margin;

      if (finalHeight > maxH) {
        finalHeight = maxH;
        finalWidth = (canvas.width * finalHeight) / canvas.height;
        xOffset = (210 - finalWidth) / 2;
      }
      
      pdf.addImage(imgData, 'PNG', xOffset, yOffset, finalWidth, finalHeight);
      pdf.save(`สลช.2_${docInputs.writerName || 'Document'}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('เกิดข้อผิดพลาดในการสร้างเอกสาร PDF กรุณาลองใหม่อีกครั้ง');
    }
  };

  // Submit E-Document request
  const handleSubmitDocument = () => {
    if (newRequestType === 'fee_report' && !docInputs.slipPreview) {
      alert('กรุณาอัปโหลดหลักฐานการโอนเงิน (E-Slip) เพื่อนำส่งเงินบำรุง');
      return;
    }
    
    if (newRequestType === 'camp_permission') {
      const missingDocs = [];
      const keys = ['project', 'order', 'consent', 'itinerary', 'students', 'map', 'contingency', 'insurance'];
      const docLabels = {
        project: 'โครงการ',
        order: 'คำสั่ง',
        consent: 'หนังสือขออนุญาตผู้ปกครอง',
        itinerary: 'กำหนดการ',
        students: 'รายชื่อนักเรียน',
        map: 'แผนที่การเดินทาง',
        contingency: 'แผนเผชิญเหตุ',
        insurance: 'กรมธรรม์ประกันภัย'
      };
      keys.forEach(k => {
        if (!docInputs.campDocs?.[k]?.preview) {
          missingDocs.push(docLabels[k]);
        }
      });
      if (missingDocs.length > 0) {
        alert(`กรุณาแนบเอกสารให้ครบถ้วน ขาดรายการ: ${missingDocs.join(', ')}`);
        return;
      }

      const uncheckedRules = [];
      const ruleLabels = {
        carRental: 'การเช่ารถ',
        inspection: 'ใบรับรองการตรวจสภาพ',
        insurance: 'ประกันอุบัติเหตุครูและนักเรียน',
        noNightTravel: 'การห้ามเดินทางในเวลากลางคืน',
        driversLimit: 'พนักงานขับรถสำรอง/เวลาพัก',
        contingencyPlan: 'แผนเผชิญเหตุและการซักซ้อม'
      };
      Object.keys(ruleLabels).forEach(k => {
        if (!docInputs.safetyRulesChecked?.[k]) {
          uncheckedRules.push(ruleLabels[k]);
        }
      });
      if (uncheckedRules.length > 0) {
        alert(`กรุณาตรวจสอบและกดยืนยันตามกฎเหล็กความปลอดภัยการเดินทาง: ${uncheckedRules.join(', ')}`);
        return;
      }
    } else if (
      newRequestType !== 'fee_report' && 
      newRequestType !== 'leader_appointment' && 
      !docInputs.uploadedPdfPreview
    ) {
      alert('กรุณาแนบไฟล์คำขอในรูปแบบ PDF เพื่อความถูกต้องสมบูรณ์');
      return;
    }

    const baseSubmission = {
      schoolId: user.schoolId,
      fiscalYear: Number(docInputs.fiscalYear),
      type: newRequestType,
      directorName: docInputs.directorName,
      senderName: docInputs.senderName,
      senderPhone: docInputs.senderPhone,
      senderEmail: docInputs.senderEmail,
      description: docInputs.description || `นำส่งเอกสารคำขอสิทธิลูกเสือประจำปีการศึกษา ${docInputs.fiscalYear}`
    };

    let submissionData = {};

    if (newRequestType === 'fee_report') {
      submissionData = {
        ...baseSubmission,
        typeName: 'สลช.11: นำส่งเงินค่าบำรุงลูกเสือ',
        scoutSamrong: Number(docInputs.scoutSamrong),
        scoutSamarn: Number(docInputs.scoutSamarn),
        scoutSamarnRunYai: Number(docInputs.scoutSamarnRunYai),
        scoutWisamarn: Number(docInputs.scoutWisamarn),
        leadersAnnual: Number(docInputs.leadersAnnual),
        leadersLifetime: Number(docInputs.leadersLifetime),
        officialsLifetime: Number(docInputs.officialsLifetime),
        netAmount: breakdown.netAmount,
        totalScoutsAmount: breakdown.totalScoutsCollected,
        schoolRetainedAmount: breakdown.scoutSchoolRetained,
        submittedScoutsAmount: breakdown.scoutSubmittedAmt,
        submittedLeadersAnnualAmount: breakdown.leadersAnnualAmt,
        submittedLeadersLifetimeAmount: breakdown.leadersLifetimeAmt,
        submittedOfficialsLifetimeAmount: breakdown.leadersLifetimeAmt,
        fileName: docInputs.slipName,
        slipStoragePath: docInputs.slipPreview
      };
    } else if (newRequestType === 'camp_permission') {
      submissionData = {
        ...baseSubmission,
        typeName: 'ขออนุญาตไปเดินทางไกลและอยู่ค่ายพักแรม',
        fileName: 'เอกสารขออนุญาตพานักเรียนไปนอกสถานศึกษา (ครบ 8 รายการ)',
        campDocs: docInputs.campDocs,
        safetyRulesChecked: docInputs.safetyRulesChecked,
        slipStoragePath: docInputs.campDocs.project.preview
      };
    } else if (newRequestType === 'leader_appointment') {
      submissionData = {
        ...baseSubmission,
        typeName: 'สลช.2: ขอแต่งตั้งผู้บังคับบัญชาลูกเสือ',
        fileName: 'สลช.2 E-Document (แบบฟอร์มออนไลน์)',
        slipStoragePath: null
      };
    } else {
      submissionData = {
        ...baseSubmission,
        typeName: 'สลช.1: ขอจัดตั้งกลุ่ม/กองลูกเสือ',
        fileName: docInputs.uploadedPdfName || 'สลช.1 E-Document (แบบฟอร์มออนไลน์)',
        slipStoragePath: docInputs.uploadedPdfPreview || null
      };
    }

    createSubmission(submissionData);
    refreshData();
    
    // Reset Form
    setDocInputs(prev => ({
      ...prev,
      scoutSamrong: 0,
      scoutSamarn: 0,
      scoutSamarnRunYai: 0,
      scoutWisamarn: 0,
      leadersAnnual: 0,
      leadersLifetime: 0,
      officialsLifetime: 0,
      slipFile: null,
      slipName: '',
      slipPreview: null,
      uploadedPdfName: '',
      uploadedPdfPreview: null,
      description: '',
      campDocs: {
        officialLetter: { name: '', preview: null },
        project: { name: '', preview: null },
        order: { name: '', preview: null },
        consent: { name: '', preview: null },
        itinerary: { name: '', preview: null },
        students: { name: '', preview: null },
        map: { name: '', preview: null },
        contingency: { name: '', preview: null },
        insurance: { name: '', preview: null }
      },
      safetyRulesChecked: {
        carRental: false,
        inspection: false,
        insurance: false,
        noNightTravel: false,
        driversLimit: false,
        contingencyPlan: false
      }
    }));
    setWizardStep(1);
    setActiveTab('dashboard');

    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  // Submit Training course enrollment
  const handleEnrollSubmit = (e) => {
    e.preventDefault();
    if (!courseSlipPreview) {
      alert('กรุณาอัปโหลดรูปภาพสลิปใบโอนเงินค่าลงทะเบียนเรียน');
      return;
    }
    const enrollData = {
      schoolId: user.schoolId,
      schoolName: user.schoolName,
      userName: user.name,
      courseId: selectedCourse.id,
      slipUrl: courseSlipPreview
    };
    registerCourse(enrollData);
    refreshData();
    setSelectedCourse(null);
    setCourseSlipPreview(null);
    setCourseSlipName('');
    alert('ส่งใบสมัครลงทะเบียนฝึกอบรมสำเร็จ เจ้าหน้าที่จะรีบทำการตรวจสอบการชำระเงินของท่าน');
    confetti({
      particleCount: 50,
      spread: 40
    });
  };

  // Submit Scout Citation Medal nomination application
  const handleMedalSubmit = (e) => {
    e.preventDefault();
    if (!medalInputs.checkService || !medalInputs.checkInvolvement) {
      alert('กรุณาตรวจสอบและประเมินคุณสมบัติเบื้องต้นให้สอดคล้องตามเกณฑ์สะสมปีราชการลูกเสือ');
      return;
    }
    if (!medalInputs.portfolioPreview) {
      alert('กรุณาอัปโหลด PDF แฟ้มประวัติประมวลผลงานเพื่อใช้ยื่นพิจารณาพระราชทานเหรียญ');
      return;
    }

    const applicationData = {
      schoolId: user.schoolId,
      schoolName: user.schoolName,
      userName: user.name,
      medalClass: medalInputs.medalClass,
      woodbadgeStatus: userCred.beads,
      description: medalInputs.achievements || 'ยื่นเสนอขอพระราชทานเหรียญสะสมความดีความชอบตามระเบียบ',
      portfolioName: medalInputs.portfolioName,
      portfolioUrl: medalInputs.portfolioPreview
    };

    applyMedal(applicationData);
    refreshData();
    
    // Reset medal inputs
    setMedalInputs({
      medalClass: 'เหรียญลูกเสือสดุดี ชั้นที่ 3',
      achievements: '',
      portfolioName: '',
      portfolioPreview: null,
      checkService: false,
      checkInvolvement: false,
      checkScoutMind: false
    });
    alert('ยื่นเรื่องข้อเสนอพระราชทานเหรียญลูกเสือสดุดีเข้าเขตพื้นที่สำเร็จ');
    confetti({
      particleCount: 80,
      spread: 60
    });
  };

  // Admin initiates document review
  const handleStartReview = (id) => {
    reviewSubmission(id, user.name);
    refreshData();
    const updated = getSubmissions().find(d => d.id === id);
    setReviewItem(updated);
  };

  // Admin approves document
  const handleApprove = (id) => {
    approveSubmission(id, user.name);
    refreshData();
    setReviewItem(null);
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.5 }
    });
  };

  // Admin rejects document
  const handleReject = () => {
    if (!rejectReason.trim()) {
      alert('กรุณาระบุระบุเหตุผลข้อผิดพลาดเพื่อแจ้งแก่คุณครู');
      return;
    }
    if (rejectModalType === 'document') {
      rejectSubmission(reviewItem.id, rejectReason, user.name);
      setReviewItem(null);
    } else if (rejectModalType === 'medal') {
      rejectMedal(reviewMedalItem.id, rejectReason, user.name);
      setReviewMedalItem(null);
    }
    refreshData();
    setShowRejectModal(false);
    setRejectReason('');
  };

  // Admin approves training registration payment
  const handleApproveReg = (id) => {
    approveRegistration(id, user.name);
    refreshData();
    setReviewRegItem(null);
    alert('อนุมัติการรับสมัครอบรมและยืนยันการชำระเงินสำเร็จ');
    confetti({
      particleCount: 60
    });
  };

  // Admin approves medal application
  const handleApproveMedal = (id) => {
    approveMedal(id, user.name);
    refreshData();
    setReviewMedalItem(null);
    alert('อนุมัติคุณสมบัติและผลงานเรียบร้อย ส่งเรื่องต่อไปยังสมาคมลูกเสือแห่งชาติเพื่อขึ้นทะเบียนสดุดี');
    confetti({
      particleCount: 80,
      spread: 70
    });
  };

  // PDF Download call
  const downloadFormPDF = async (targetSubmission) => {
    setIsGeneratingPDF(true);
    const element = printTemplateRef.current;
    
    try {
      element.style.display = 'block';
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false
      });
      element.style.display = 'none';

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const margin = 5; // 0.5 cm = 5 mm
      const maxW = 210 - (margin * 2);
      const maxH = 297 - (margin * 2);

      let finalWidth = maxW;
      let finalHeight = (canvas.height * finalWidth) / canvas.width;
      let xOffset = margin;
      let yOffset = margin;

      if (finalHeight > maxH) {
        finalHeight = maxH;
        finalWidth = (canvas.width * finalHeight) / canvas.height;
        xOffset = (210 - finalWidth) / 2;
      }
      
      pdf.addImage(imgData, 'PNG', xOffset, yOffset, finalWidth, finalHeight);
      pdf.save(`แบบนำส่งเงิน_สลช11_${targetSubmission.schoolName}_ปี_${targetSubmission.fiscalYear}.pdf`);
    } catch (error) {
      console.error('PDF Generation failed', error);
      alert('การสร้างไฟล์ PDF ล้มเหลว กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Search filtering
  const allSchoolSubmissions = useMemo(() => {
    const mappedGroupRequests = groupRequests.filter(g => user?.role !== 'school' || g.schoolId === user?.schoolId).map(g => {
      let mappedStatus = 'submitted';
      if (g.status === 'draft') mappedStatus = g.adminComment ? 'rejected' : 'draft';
      if (g.status === 'approved_by_sesao1' || g.status === 'submitted_to_national' || g.status === 'approved_by_national') mappedStatus = 'approved';
      if (g.status === 'pending_sesao1') mappedStatus = 'submitted';
      
      return {
        id: g.id,
        schoolId: g.schoolId,
        schoolName: g.schoolName,
        typeName: 'สลช.1 และ สลช.2: ขอจัดตั้งกลุ่ม/กองและแต่งตั้งผู้บังคับบัญชา',
        trackingNo: g.id.replace('greq_', 'TS').toUpperCase(),
        fileName: g.fileUrl ? 'เอกสารแนบ.pdf' : '-',
        fiscalYear: new Date(g.submittedAt).getFullYear() + 543,
        status: mappedStatus,
        adminComment: g.adminComment,
        submittedAt: g.submittedAt,
        type: 'group_setup',
        originalStatus: g.status
      };
    });
    
    return [...submissions, ...mappedGroupRequests].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  }, [submissions, groupRequests, user]);

  const filteredSubmissions = allSchoolSubmissions.filter(sub => {
    if (user?.role === 'school' && sub.schoolId !== user.schoolId) {
      return false;
    }
    const matchesSearch = sub.schoolName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          sub.typeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          sub.trackingNo.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredForms = forms.filter(f => 
    f.name.toLowerCase().includes(formSearch.toLowerCase()) ||
    f.code.toLowerCase().includes(formSearch.toLowerCase())
  );

  const filteredUsers = registeredUsers.filter(u => u.schoolId === selectedSchoolId);

  const renderSLC1Form = (type, item, idx) => {
    // type: 'group' or 'troop'
    const isGroup = type === 'group';
    const isTroop = type === 'troop';
    
    // Auto populate applicant from schoolProfileInputs
    const applicantName = schoolProfileInputs.directorName || user?.name || '';
    const applicantPhone = schoolProfileInputs.troopPhone || schoolProfileInputs.responsiblePhone || '';
    
    // Parse address basic (house no, moo, road, tambon, amphoe, province)
    const fullAddr = schoolProfileInputs.address || '';
    
    // Filter commanders for this specific form
    let filteredCmds = [];
    if (isGroup) {
      const gNum = item ? String(item.groupNumber) : '';
      filteredCmds = groupSetupData.commanders.filter(c => 
        c.positionLevel && c.positionLevel.includes('กลุ่ม') && (!gNum || String(c.positionGroup || '1') === gNum)
      );
      filteredCmds.sort((a, b) => {
        const isADeputy = a.positionLevel?.includes('รอง');
        const isBDeputy = b.positionLevel?.includes('รอง');
        if (!isADeputy && isBDeputy) return -1;
        if (isADeputy && !isBDeputy) return 1;
        return 0;
      });
    } else if (isTroop) {
      const gNum = item ? String(item.groupNumber || '1') : '';
      const tNum = item ? String(item.unitNumber) : '';
      filteredCmds = groupSetupData.commanders.filter(c => 
        c.positionLevel && c.positionLevel.includes('กอง') && (!gNum || String(c.positionGroup || '1') === gNum) && (!tNum || String(c.positionTroop || '1') === tNum)
      );
      filteredCmds.sort((a, b) => {
        const isADeputy = a.positionLevel?.includes('รอง');
        const isBDeputy = b.positionLevel?.includes('รอง');
        if (!isADeputy && isBDeputy) return -1;
        if (isADeputy && !isBDeputy) return 1;
        return 0;
      });
    }

    return (
      <div key={`${type}-${idx}`} id={`group-setup-slc1-${type}-${idx}`} className="w-[210mm] min-h-[297mm] p-8 bg-white text-black font-serif relative box-border slc1-page" style={{ fontFamily: '"TH Sarabun New", Sarabun, "Thai Sans Neue", sans-serif' }}>
        <div className="absolute top-8 right-10 font-bold text-lg">สลช. ๑</div>
        <div className="flex flex-col items-center mb-5 mt-4">
          <div className="mb-1" style={{ width: '2.5cm', height: '2.5cm' }}>
             <img src="/logo/logo_black.png" alt="Scout Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="font-bold text-lg mb-5">แบบคำร้องขอจัดตั้งกลุ่มหรือกองลูกเสือ</h1>
        </div>
        <div className="w-full text-[9pt] leading-[1.2]">
          <div className="flex justify-end space-x-2 items-baseline whitespace-nowrap">
            <span className="w-16">เขียนที่</span>
            <span className="border-b border-dotted border-black leading-none pdf-override-border w-64 text-center font-bold text-blue-900 overflow-visible"><span className="pdf-override-text">{toThaiNumeral(user?.schoolName || '')}</span></span>
          </div>
          <div className="flex justify-end space-x-2 items-baseline mt-1 mb-5 whitespace-nowrap">
            <span className="w-16">วันที่</span>
            <span className="border-b border-dotted border-black leading-none pdf-override-border w-16 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(new Date().getDate())}</span></span>
            <span className="w-8">เดือน</span>
            <span className="border-b border-dotted border-black leading-none pdf-override-border w-24 text-center font-bold text-blue-900"><span className="pdf-override-text">{new Date().toLocaleDateString('th-TH', { month: 'long' })}</span></span>
            <span className="w-8">พ.ศ.</span>
            <span className="border-b border-dotted border-black leading-none pdf-override-border w-20 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(new Date().getFullYear() + 543)}</span></span>
          </div>

          <div className="flex space-x-2 items-baseline mb-1 ml-16 whitespace-nowrap">
            <span className="w-16">ข้าพเจ้า</span>
            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(applicantName)}</span></span>
            <span className="w-16 text-right">ตำแหน่ง</span>
            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">ผู้อำนวยการลูกเสือโรงเรียน</span></span>
          </div>

          <div className="flex space-x-2 items-baseline mb-1 whitespace-nowrap">
            <span className="w-16">ที่อยู่โรงเรียน</span>
            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900 overflow-visible"><span className="pdf-override-text">{toThaiNumeral(fullAddr)}</span></span>
          </div>

          <div className="flex space-x-2 items-baseline mb-5 whitespace-nowrap">
            <span className="w-16">โทรศัพท์</span>
            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(applicantPhone)}</span></span>
          </div>

          <div className="flex mb-1">
            <span className="w-24">ยื่นคำร้องต่อ</span>
            <div className="flex flex-col space-y-1">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border border-black flex items-center justify-center" />
                <span>เลขาธิการสำนักงานลูกเสือแห่งชาติ</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border border-black flex items-center justify-center bg-black text-white text-xs">✓</div>
                <span>ผู้อำนวยการลูกเสือจังหวัด</span>
              </div>
            </div>
          </div>
          
          <div className="ml-8 mb-1 mt-4">
            <span>ข้อ ๑ ข้าพเจ้าประสงค์ขอจัดฝึกอบรมลูกเสือตามวัตถุประสงค์คณะลูกเสือแห่งชาติ มีผู้สมัครเข้าเป็นลูกเสือถึงวันที่ยื่นคำร้อง จำนวน</span>
            <span className="border-b border-dotted border-black leading-none pdf-override-border w-16 inline-block text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral((isTroop ? 40 : (groupSetupData.units.length * 40)) || 0)}</span></span>
            <span>คน จึงขอดำเนินการ ดังนี้</span>
            
            <div className="ml-8 mt-1 space-y-1">
              <div className="flex items-center space-x-2">
                <div className={`w-4 h-4 border border-black flex items-center justify-center ${isGroup ? 'bg-black text-white text-xs' : ''}`}>
                  {isGroup && '✓'}
                </div>
                <span>ขอตั้งกลุ่มลูกเสือ กลุ่มที่</span>
                <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(isGroup && item ? item.groupNumber : '')}</span></span>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-4 h-4 border border-black flex items-center justify-center ${isTroop ? 'bg-black text-white text-xs' : ''}`}>
                  {isTroop && '✓'}
                </div>
                <span>ขอตั้งกองลูกเสือ กองที่</span>
                <span className="border-b border-dotted border-black leading-none pdf-override-border w-64 inline-block text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(isTroop && item ? item.unitNumber : '')}</span></span>
              </div>

              <div className="ml-8 whitespace-nowrap">
                <div className="flex space-x-2">
                  <span>กลุ่มที่</span>
                  <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(isTroop && item ? (item.groupNumber || '1') : '')}</span></span>
                  <span>ประเภท</span>
                  <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(isTroop && item ? item.type : '')}</span></span>
                  <span>เหล่า</span>
                  <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(isTroop && item ? (item.branch || 'เสนา') : '')}</span></span>
                </div>
                <div className="flex space-x-2 items-baseline mt-1">
                  <span>ที่ตั้ง เลขที่</span>
                  <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900 overflow-visible"><span className="pdf-override-text">{toThaiNumeral(fullAddr)}</span></span>
                </div>
              </div>
            </div>
          </div>

          <div className="ml-8 mb-1 mt-10 whitespace-nowrap">
            <div className="flex">
              <span>ข้อ ๒ ข้าพเจ้าขอเสนอตั้งชื่อกลุ่มลูกเสือหรือกองลูกเสือ ชื่อ</span>
              <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900 overflow-visible"><span className="pdf-override-text">{toThaiNumeral(user?.schoolName || '')}</span></span>
            </div>
          </div>

          <div className="ml-8 mb-1 mt-4">
            <span>ข้อ ๓ การขอจัดตั้งกลุ่มลูกเสือหรือกองลูกเสือ มีผู้บังคับบัญชาลูกเสือ จำนวน</span>
            <span className="border-b border-dotted border-black leading-none pdf-override-border w-16 inline-block text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(filteredCmds.length || 0)}</span></span>
            <span>คน ต่อไปนี้</span>
            
            <div className="ml-8 mt-1 space-y-1">
              {[1, 2, 3].map((num, i) => {
                const cmd = filteredCmds[i];
                return (
                  <div key={i} className="flex space-x-2">
                    <span className="mr-2">๓.{toThaiNumeral(num)} </span>
                    <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">{cmd ? toThaiNumeral(`${cmd.name} ${cmd.positionLevel ? `(${cmd.positionLevel})` : ''}`) : ''}</span></span>
                    <span className="w-24">วุฒิทางลูกเสือ</span>
                    <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">{cmd ? toThaiNumeral(cmd.scoutQualifications) : ''}</span></span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="ml-8 mb-5 mt-4">
            <span>จึงเรียนมาเพื่อโปรดพิจารณา</span>
          </div>

          <div className="flex flex-col items-end mb-5">
            <div className="flex space-x-2 items-baseline mb-1">
              <span>ลงชื่อ</span>
              <span className="border-b border-dotted border-black leading-none pdf-override-border w-48 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(applicantName)}</span></span>
              <span>ผู้ยื่นคำร้อง</span>
            </div>
            <div className="flex space-x-2 items-baseline w-64 justify-center">
              <span>(</span>
              <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(applicantName)}</span></span>
              <span>)</span>
            </div>
            <div className="mt-1 text-center w-80">
              ผู้อำนวยการลูกเสือโรงเรียน / ผู้กำกับกองลูกเสือนอกโรงเรียน
            </div>
          </div>

          {/* Approval Boxes */}
          <div className="flex justify-between mt-4">
            <div className="border border-black p-3 w-[45%] relative">
              <div className="text-center mb-5">ความเห็นของเจ้าหน้าที่ลูกเสือ</div>
              <div className="border-b border-dotted border-black leading-none pdf-override-border w-full mb-3"></div>
              <div className="border-b border-dotted border-black leading-none pdf-override-border w-full mb-6"></div>
              <div className="flex space-x-2">
                <span>ลงชื่อ</span>
                <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
              </div>
              <div className="flex space-x-2 items-baseline mt-1 px-8">
                <span>(</span>
                <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                <span>)</span>
              </div>
            </div>
            
            <div className="border border-black p-3 w-[45%] relative">
              <div className="flex justify-center space-x-4 mb-5">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border border-black"></div>
                  <span>เห็นควรตามคำร้องขอ</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border border-black"></div>
                  <span>ไม่เห็นควร</span>
                </div>
              </div>
              <div className="border-b border-dotted border-black leading-none pdf-override-border w-full mb-3"></div>
              <div className="border-b border-dotted border-black leading-none pdf-override-border w-full mb-6"></div>
              <div className="flex space-x-2">
                <span>ลงชื่อ</span>
                <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
              </div>
              <div className="flex space-x-2 items-baseline mt-1 px-8">
                <span>(</span>
                <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                <span>)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col bg-[#FAF9F5] min-h-screen text-slate-800">
      
      {/* 1. SSO LOGIN & REGISTRATION PANEL SIMULATOR */}
      {!user ? (
        <div className="flex-1 flex items-center justify-center px-4 py-16 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 min-h-screen">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-yellow-500/20 my-auto">
            
            {isRegistering ? (
              /* REGISTRATION INTERFACE */
              <>
                <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 p-8 text-white relative overflow-hidden">
                  <div className="absolute right-0 bottom-0 opacity-10 translate-y-6 translate-x-6">
                    <Users size={200} />
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-slate-950 rounded-xl">
                      <span className="text-emerald-400 font-extrabold text-xl">⚜</span>
                    </div>
                    <div>
                      <h1 className="font-bold text-lg leading-none">SESAO 1 Scout Connect</h1>
                      <p className="text-[10px] text-emerald-250 mt-1 font-bold">สพม.กท 1 • ระบบลงทะเบียนบุคลากรลูกเสือ</p>
                    </div>
                  </div>
                  <h2 className="text-2xl font-black mt-6">ลงทะเบียนเข้าใช้งานระบบ</h2>
                </div>

                <form onSubmit={handleRegister} className="p-8 space-y-4 max-h-[60vh] overflow-y-auto">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">ประเภทบุคลากร</label>
                    <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl text-center text-xs">
                      <button
                        type="button"
                        onClick={() => { setRegPosition('teacher'); setRegPositionText('ครู'); setIsCustomRegPosition(false); }}
                        className={`py-2 px-1 rounded-lg font-bold transition-all cursor-pointer ${
                          regPosition === 'teacher' 
                            ? 'bg-white text-slate-900 shadow-sm font-extrabold' 
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        ครู
                      </button>
                      <button
                        type="button"
                        onClick={() => { setRegPosition('executive'); setRegPositionText('ผู้อำนวยการชำนาญการพิเศษ'); setIsCustomRegPosition(false); }}
                        className={`py-2 px-1 rounded-lg font-bold transition-all cursor-pointer ${
                          regPosition === 'executive' 
                            ? 'bg-white text-slate-900 shadow-sm font-extrabold' 
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        ผู้บริหาร
                      </button>
                      <button
                        type="button"
                        onClick={() => { setRegPosition('personnel'); setRegPositionText('เจ้าหน้าที่สนับสนุนการศึกษา'); setIsCustomRegPosition(false); }}
                        className={`py-2 px-1 rounded-lg font-bold transition-all cursor-pointer ${
                          regPosition === 'personnel' 
                            ? 'bg-white text-slate-900 shadow-sm font-extrabold' 
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        บุคลากร
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">ชื่อ-นามสกุลจริง</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="เช่น นายสมชาย ใจดี"
                        className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        required
                      />
                      <User className="absolute left-3 top-3 text-slate-400" size={16} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">เบอร์โทรศัพท์มือถือ</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="ระบุเบอร์มือถือติดต่อสะดวก"
                        className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        required
                      />
                      <Phone className="absolute left-3 top-3 text-slate-400" size={16} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">หมายเลขบัตรประชาชน (13 หลัก)</label>
                    <div className="relative">
                      <input
                        type="text"
                        maxLength={13}
                        value={regCitizenId}
                        onChange={(e) => setRegCitizenId(e.target.value.replace(/\D/g, ''))}
                        placeholder="กรอกเลขบัตรประชาชนสำหรับเข้าสู่ระบบ"
                        className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold font-mono"
                        required
                      />
                      <CreditCard className="absolute left-3 top-3.5 text-slate-400" size={16} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">รหัสผ่านสำหรับเข้าใช้งานระบบ</label>
                    <div className="relative">
                      <input
                        type="password"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="กำหนดรหัสผ่านเข้าใช้งานอย่างน้อย 4 ตัวอักษร"
                        className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
                        required
                      />
                      <Info className="absolute left-3 top-3.5 text-slate-400" size={16} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">ตำแหน่งจริง/วิทยฐานะ (ทางราชการ)</label>
                    <div className="space-y-2">
                      <div className="relative">
                        <select
                          value={isCustomRegPosition ? 'custom' : regPositionText}
                          onChange={(e) => {
                            if (e.target.value === 'custom') {
                              setIsCustomRegPosition(true);
                              setRegPositionText('');
                            } else {
                              setIsCustomRegPosition(false);
                              setRegPositionText(e.target.value);
                            }
                          }}
                          className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent appearance-none font-semibold"
                        >
                          {(OFFICIAL_POSITIONS[regPosition] || []).map((pos, idx) => (
                            <option key={idx} value={pos}>{pos}</option>
                          ))}
                          <option value="custom">✏️ อื่นๆ (กรอกเอง)</option>
                        </select>
                        <GraduationCap className="absolute left-3 top-3.5 text-slate-400" size={16} />
                      </div>
                      
                      {isCustomRegPosition && (
                        <div className="relative animate-in slide-in-from-top-1 duration-200">
                          <input
                            type="text"
                            required
                            value={regPositionText}
                            onChange={(e) => setRegPositionText(e.target.value)}
                            placeholder="ระบุตำแหน่งจริง/วิทยฐานะของคุณ"
                            className="w-full pl-3 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">โรงเรียน/หน่วยงานต้นสังกัด (สพม.กท 1)</label>
                    <div className="relative">
                      <select
                        value={regSchoolId}
                        onChange={(e) => setRegSchoolId(e.target.value)}
                        className="w-full pl-3 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent appearance-none"
                      >
                        {schools.map(s => (
                          <option key={s.id} value={s.id}>{s.name} ({s.district})</option>
                        ))}
                      </select>
                      <Building className="absolute right-3 top-3 text-slate-400 pointer-events-none" size={16} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">อีเมลโรงเรียน/ส่วนตัว (เลือกใส่ได้)</label>
                    <div className="relative">
                      <input
                        type="email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="เช่น school@gmail.com (ปล่อยว่างเพื่อสร้างอัตโนมัติ)"
                        className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      <Mail className="absolute left-3 top-3 text-slate-400" size={16} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">คุณวุฒิทางลูกเสือวิชาชีพเริ่มต้น</label>
                    <div className="relative">
                      <select
                        value={regWoodbadge}
                        onChange={(e) => setRegWoodbadge(e.target.value)}
                        className="w-full pl-3 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent appearance-none"
                      >
                        <option value="ไม่มีคุณวุฒิ">ไม่มีคุณวุฒิวูดแบดจ์ (ยังไม่ได้รับแต่งตั้ง)</option>
                        <option value="วูดแบดจ์ 1 ท่อน (ขั้นความรู้ทั่วไป)">วูดแบดจ์ 1 ท่อน (ขั้นความรู้ทั่วไป)</option>
                        <option value="วูดแบดจ์ 2 ท่อน">วูดแบดจ์ 2 ท่อน (Wood Badge 2 Beads)</option>
                        <option value="วูดแบดจ์ 3 ท่อน">วูดแบดจ์ 3 ท่อน (ALT-WB 3 Beads)</option>
                        <option value="วูดแบดจ์ 4 ท่อน">วูดแบดจ์ 4 ท่อน (LT-WB 4 Beads)</option>
                      </select>
                      <Award className="absolute right-3 top-3 text-slate-400 pointer-events-none" size={16} />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4">
                    <button
                      type="button"
                      onClick={() => setIsRegistering(false)}
                      className="w-1/2 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition-all text-sm cursor-pointer"
                    >
                      ย้อนกลับ
                    </button>
                    <button
                      type="submit"
                      className="w-1/2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-lg transition-all text-sm cursor-pointer flex items-center justify-center gap-1"
                    >
                      <span>ลงทะเบียน</span>
                      <PlusCircle size={16} />
                    </button>
                  </div>
                </form>
              </>
            ) : (
              /* LOGIN INTERFACE */
              <>
                <div className="bg-gradient-to-r from-yellow-500 via-amber-500 to-yellow-400 p-8 text-slate-950 relative overflow-hidden">
                  <div className="absolute right-0 bottom-0 opacity-10 translate-y-6 translate-x-6">
                    <Users size={200} />
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-slate-950 rounded-xl">
                      <span className="text-yellow-400 font-extrabold text-xl">⚜</span>
                    </div>
                    <div>
                      <h1 className="font-bold text-lg leading-none">SESAO 1 Scout Connect</h1>
                      <p className="text-xs text-slate-800 mt-1 font-bold">สพม.กท 1 • ศูนย์ประสานงานลูกเสือดิจิทัล</p>
                    </div>
                  </div>
                  <h2 className="text-2xl font-black mt-6">เข้าสู่ระบบด้วย Google Account</h2>
                </div>
                
                <form onSubmit={handleLogin} className="p-8 space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">สิทธิ์การเข้าใช้งาน</label>
                    <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setLoginRole('school')}
                        className={`py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                          loginRole === 'school' 
                            ? 'bg-white text-slate-900 shadow-sm font-extrabold' 
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        หน่วยงาน/บุคคล(ผู้ยื่นคำร้อง)
                      </button>
                      <button
                        type="button"
                        onClick={() => setLoginRole('admin')}
                        className={`py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                          loginRole === 'admin' 
                            ? 'bg-slate-900 text-yellow-400 shadow-sm font-extrabold' 
                            : 'text-slate-500 hover:text-slate-950'
                        }`}
                      >
                        เจ้าหน้าที่เขตพื้นที่ฯ
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">หมายเลขบัตรประชาชน (13 หลัก)</label>
                      <div className="relative">
                        <input
                          type="text"
                          maxLength={13}
                          value={loginCitizenId}
                          onChange={(e) => setLoginCitizenId(e.target.value.replace(/\D/g, ''))}
                          placeholder="กรอกเลขบัตรประชาชน 13 หลัก"
                          className="w-full pl-10 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 font-semibold font-mono"
                          required
                        />
                        <CreditCard className="absolute left-3 top-3.5 text-slate-400 pointer-events-none" size={16} />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">รหัสผ่าน</label>
                      <div className="relative">
                        <input
                          type="password"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="กรอกรหัสผ่านเข้าใช้งาน"
                          className="w-full pl-10 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 font-semibold"
                          required
                        />
                        <Info className="absolute left-3 top-3.5 text-slate-400 pointer-events-none" size={16} />
                      </div>
                    </div>

                    {loginRole === 'school' && (
                      <p className="text-[10px] text-slate-400 leading-normal font-semibold">
                        💡 สำหรับเข้าใช้งานหน่วยงาน/บุคคล(ผู้ยื่นคำร้อง): เลขบัตร <span className="font-bold text-amber-600 font-mono">1100100123456</span> รหัสผ่าน <span className="font-bold text-amber-600 font-mono">password</span> (นางรัชนี)
                      </p>
                    )}
                    {loginRole === 'admin' && (
                      <p className="text-[10px] text-slate-400 leading-normal font-semibold">
                        💡 สำหรับเข้าใช้งานเจ้าหน้าที่: เลขบัตร <span className="font-bold text-amber-600 font-mono">9999999999999</span> รหัสผ่าน <span className="font-bold text-amber-600 font-mono">admin</span> (นายสมชาย)
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-4 bg-slate-950 hover:bg-slate-900 text-yellow-400 font-extrabold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>เข้าสู่ระบบ สพม.กท 1 (Google SSO)</span>
                    <ChevronRight size={18} />
                  </button>
                </form>

                <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-col items-center gap-2">
                  <button 
                    type="button" 
                    onClick={() => {
                      setIsRegistering(true);
                      setRegSchoolId(selectedSchoolId);
                    }}
                    className="text-xs text-amber-600 hover:text-amber-800 font-extrabold transition-colors cursor-pointer"
                  >
                    ลงทะเบียนผู้ใช้ สพม.กท 1 ใหม่ (ครู / ผู้บริหาร / บุคลากร)
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        
        /* 2. AUTHENTICATED SYSTEM CONTAINER */
        <div className="flex-1 flex flex-col md:flex-row min-h-screen">
          
          {/* SIDEBAR NAVIGATION PANEL */}
          <aside className="w-full md:w-64 bg-slate-950 text-slate-300 flex flex-col border-r border-slate-900 shrink-0">
            <div className="p-6 border-b border-slate-900 bg-slate-900 flex items-center gap-3">
              <div className="p-2 bg-yellow-400 rounded-xl text-slate-950 font-bold shrink-0">
                ⚜
              </div>
              <div className="overflow-hidden">
                <h1 className="font-extrabold text-sm text-yellow-400 tracking-tight truncate">SESAO 1 Scout Connect</h1>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">สพม.กรุงเทพมหานคร เขต 1</p>
              </div>
            </div>

            <nav className="flex-1 p-4 space-y-1.5">
              {['school', 'admin'].includes(user?.role) ? (
                <>
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className={`w-full text-left py-3 px-4 rounded-xl text-sm font-extrabold flex items-center gap-3 transition-all ${
                      activeTab === 'dashboard'
                        ? 'bg-yellow-400 text-slate-950 shadow-md font-extrabold'
                        : 'hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    <Building size={18} />
                    <span>หน้าหลักแดชบอร์ด</span>
                  </button>
                  <button
                    onClick={() => { setActiveTab('wizard'); setNewRequestType('troop_setup'); setWizardStep(1); }}
                    className={`w-full text-left py-3 px-4 rounded-xl text-sm font-extrabold flex items-center gap-3 transition-all ${
                      activeTab === 'wizard'
                        ? 'bg-yellow-400 text-slate-950 shadow-md font-extrabold'
                        : 'hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    <PlusCircle size={18} />
                    <span>ยื่นคำร้อง E-Document</span>
                  </button>
                  <button
                    onClick={() => { setActiveTab('fee_report'); setNewRequestType('fee_report'); setWizardStep(1); }}
                    className={`w-full text-left py-3 px-4 rounded-xl text-sm font-extrabold flex items-center gap-3 transition-all ${
                      activeTab === 'fee_report'
                        ? 'bg-yellow-400 text-slate-950 shadow-md font-extrabold'
                        : 'hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    <Wallet size={18} />
                    <span>นำส่งเงินค่าบำรุง (สลช.11)</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('group_setup')}
                    className={`w-full text-left py-3 px-4 rounded-xl text-sm font-extrabold flex items-center gap-3 transition-all ${
                      activeTab === 'group_setup'
                        ? 'bg-yellow-400 text-slate-950 shadow-md font-extrabold'
                        : 'hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    <Users size={18} />
                    <span>ตั้งกลุ่ม/กอง/ผู้บังคับบัญชา</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('training')}
                    className={`w-full text-left py-3 px-4 rounded-xl text-sm font-extrabold flex items-center gap-3 transition-all ${
                      activeTab === 'training'
                        ? 'bg-yellow-400 text-slate-950 shadow-md font-extrabold'
                        : 'hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    <GraduationCap size={18} />
                    <span>การฝึกอบรมลูกเสือ</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('medal_request')}
                    className={`w-full text-left py-3 px-4 rounded-xl text-sm font-extrabold flex items-center gap-3 transition-all ${
                      activeTab === 'medal_request'
                        ? 'bg-yellow-400 text-slate-950 shadow-md font-extrabold'
                        : 'hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    <Award size={18} />
                    <span>เสนอขอพระราชทานเหรียญฯ</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setActiveTab('admin')}
                  className={`w-full text-left py-3 px-4 rounded-xl text-sm font-extrabold flex items-center gap-3 transition-all ${
                    activeTab === 'admin'
                      ? 'bg-yellow-400 text-slate-950 shadow-md font-extrabold'
                      : 'hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <Users size={18} />
                  <span>คำร้องรอดำเนินการ</span>
                </button>
              )}
              
              <button
                onClick={() => setActiveTab('resources')}
                className={`w-full text-left py-3 px-4 rounded-xl text-sm font-extrabold flex items-center gap-3 transition-all ${
                  activeTab === 'resources'
                    ? 'bg-yellow-400 text-slate-950 shadow-md'
                    : 'hover:bg-slate-900 hover:text-white'
                }`}
              >
                <BookOpen size={18} />
                <span>คลังประกาศข่าว & แบบฟอร์ม</span>
              </button>

              {['school', 'admin'].includes(user?.role) && (
                <button
                  onClick={() => setActiveTab('school_profile')}
                  className={`w-full text-left py-3 px-4 rounded-xl text-sm font-extrabold flex items-center gap-3 transition-all ${
                    activeTab === 'school_profile'
                      ? 'bg-yellow-400 text-slate-950 shadow-md'
                      : 'hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <span className="text-[18px]">⚙️</span>
                  <span>ตั้งค่าข้อมูลโรงเรียน</span>
                </button>
              )}
            </nav>

            <div className="p-4 border-t border-slate-900 bg-slate-900/50 space-y-3">
              <div className="flex items-center gap-3 p-1.5 overflow-hidden">
                <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                  <User size={16} className="text-yellow-400" />
                </div>
                <div className="overflow-hidden">
                  <h4 className="text-xs font-extrabold text-white truncate">{user.name}</h4>
                  <p className="text-[9px] text-slate-400 font-semibold truncate">{user.schoolName}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full py-2 bg-red-950/40 text-red-400 hover:bg-red-950 hover:text-red-300 border border-red-900/30 font-bold rounded-lg text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut size={12} />
                <span>ออกจากระบบ</span>
              </button>
            </div>
          </aside>

          {/* MAIN PAGE VIEW CONTENT */}
          <main className="flex-1 flex flex-col overflow-y-auto">
            {/* Header top sticky panel */}
            <header className="h-16 border-b border-slate-200/80 bg-white/70 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-6">
              <div className="flex items-center gap-2 text-slate-800">
                <span className="text-yellow-500 font-black">⚜</span>
                <span className="text-sm font-extrabold tracking-tight">สพม.กท 1 • ศูนย์ประสานงานลูกเสือ</span>
              </div>
              <div className="flex items-center gap-4">
                {/* Wood Badge Profile info badge */}
                {['school', 'admin'].includes(user?.role) && (
                  <div className="relative">
                    <button
                      onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                      className="bg-yellow-400 hover:bg-yellow-500 text-slate-950 py-1.5 px-3 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Award size={14} />
                      <span>ประวัติวูดแบดจ์: {userCred.beads}</span>
                    </button>
                    {showProfileDropdown && (
                      <div className="absolute right-0 mt-2 w-64 bg-slate-950 text-slate-300 rounded-xl border border-slate-800 shadow-xl p-4 z-50 text-xs font-semibold space-y-2">
                        <p className="text-white font-extrabold border-b border-slate-800 pb-1 flex items-center gap-1 text-[10px] uppercase tracking-wider text-yellow-400">
                          <AwardIcon size={12} />
                          <span>Wood Badge Profile</span>
                        </p>
                        <p><strong>ชื่อผู้ถือ:</strong> {user.name}</p>
                        <p><strong>คุณวุฒิปัจจุบัน:</strong> {userCred.beads}</p>
                        <p><strong>เลขที่ใบแต่งตั้ง:</strong> {userCred.certNo}</p>
                        <p><strong>วันที่ได้รับสิทธิ์:</strong> {userCred.approvedDate}</p>
                        
                        {userCred.certificateFile ? (
                          <div className="space-y-1.5 mt-2 pt-2 border-t border-slate-800">
                            <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-2 rounded-lg">
                              <span className="text-[10px] text-emerald-400 font-bold truncate max-w-[130px]" title={userCred.certificateFileName}>
                                📄 {userCred.certificateFileName || 'วุฒิบัตร.pdf'}
                              </span>
                              <button
                                onClick={() => {
                                  const link = document.createElement('a');
                                  link.href = userCred.certificateFile;
                                  link.download = userCred.certificateFileName || 'woodbadge_certificate.pdf';
                                  document.body.appendChild(link);
                                  link.click();
                                  document.body.removeChild(link);
                                }}
                                className="text-[10px] text-yellow-400 hover:text-yellow-300 font-extrabold cursor-pointer"
                              >
                                ดาวน์โหลด
                              </button>
                            </div>
                            <label htmlFor="user-cert-upload" className="block w-full text-center text-[9px] text-slate-500 hover:text-slate-400 cursor-pointer font-bold">
                              🔄 เปลี่ยนไฟล์วุฒิบัตร
                            </label>
                          </div>
                        ) : (
                          <div className="pt-2 border-t border-slate-800">
                            <label htmlFor="user-cert-upload" className="block w-full py-1.5 px-3 bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:border-slate-700 text-center text-[10px] text-yellow-400 font-extrabold rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1.5">
                              <Upload size={12} />
                              <span>อัปโหลดวุฒิบัตร Wood Badge</span>
                            </label>
                          </div>
                        )}
                        <input
                          type="file"
                          onChange={handleUserCertUpload}
                          className="hidden"
                          id="user-cert-upload"
                          accept="application/pdf,image/*"
                        />
                      </div>
                    )}
                  </div>
                )}
                <span className="h-3 w-px bg-slate-300"></span>
                <span className="text-xs font-semibold text-slate-500">ปีการศึกษา: 2569</span>
              </div>
            </header>

            <div className="p-6 md:p-8 flex-1 max-w-7xl w-full mx-auto space-y-8">
              
              {/* VIEW: SCHOOL PROFILE SETTINGS */}
              {activeTab === 'school_profile' && ['school', 'admin'].includes(user?.role) && (
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="bg-slate-50 border-b border-slate-200 p-6 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                          <Settings size={20} className="font-extrabold" />
                        </div>
                        <div>
                          <h3 className="font-extrabold text-slate-900 text-lg">ตั้งค่าข้อมูลพื้นฐานโรงเรียน</h3>
                          <p className="text-sm text-slate-500 font-medium">ข้อมูลนี้จะถูกนำไปใช้ในแบบฟอร์มคำร้องต่างๆ โดยอัตโนมัติ</p>
                        </div>
                      </div>
                      <button
                        onClick={handleSaveSchoolProfile}
                        className="bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-extrabold px-6 py-2.5 rounded-xl shadow-sm transition-all flex items-center gap-2"
                      >
                        <Save size={16} />
                        <span>บันทึกข้อมูล</span>
                      </button>
                    </div>

                    <div className="p-6 md:p-8 space-y-8">
                      {/* Form section 1: กองลูกเสือ */}
                      <div className="space-y-4">
                        <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2 text-md">ข้อมูลกองลูกเสือ</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">ชื่อกองลูกเสือ</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.troopName}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, troopName: e.target.value }))}
                              placeholder="เช่น กองลูกเสือสามัญรุ่นใหญ่และวิสามัญ โรงเรียน..."
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">ที่อยู่ (กองลูกเสือ) <span className="text-red-500">*</span></label>
                            <input
                              type="text"
                              value={schoolProfileInputs.address}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, address: e.target.value }))}
                              placeholder="ที่ตั้งของกองลูกเสือ"
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">โทรศัพท์ (กอง/โรงเรียน)</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.troopPhone}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, troopPhone: e.target.value }))}
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">โทรสาร</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.troopFax}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, troopFax: e.target.value }))}
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">E-Mail (กอง/โรงเรียน)</label>
                            <input
                              type="email"
                              value={schoolProfileInputs.troopEmail}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, troopEmail: e.target.value }))}
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Form section 1.5: ผู้อำนวยการ */}
                      <div className="space-y-4 pt-4 border-t border-slate-100">
                        <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2 text-md">ข้อมูลผู้อำนวยการโรงเรียน/หัวหน้าหน่วยงาน</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">ชื่อผู้อำนวยการโรงเรียน/หัวหน้าหน่วยงาน (ผู้ลงนาม) <span className="text-red-500">*</span></label>
                            <input
                              type="text"
                              value={schoolProfileInputs.directorName}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, directorName: e.target.value }))}
                              placeholder="เช่น นายสมชาย ใจดี"
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Form section 2: ผู้รับผิดชอบ */}
                      <div className="space-y-4 pt-4 border-t border-slate-100">
                        <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2 text-md">ข้อมูลผู้รับผิดชอบการนำส่งเงิน/ดำเนินการ</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">ชื่อผู้รับผิดชอบ</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.responsibleName}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, responsibleName: e.target.value }))}
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">ตำแหน่ง</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.responsiblePosition}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, responsiblePosition: e.target.value }))}
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">โทรศัพท์ (ผู้รับผิดชอบ)</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.responsiblePhone}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, responsiblePhone: e.target.value }))}
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">E-Mail (ผู้รับผิดชอบ)</label>
                            <input
                              type="email"
                              value={schoolProfileInputs.responsibleEmail}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, responsibleEmail: e.target.value }))}
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                        </div>
                      </div>

                                            {/* Form section 3: ข้อมูลหนังสือนำส่ง */}
                      <div className="space-y-4 pt-4 border-t border-slate-100">
                        <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2 text-md flex items-center gap-2">
                          <FileText size={18} className="text-amber-500" /> ข้อมูลสำหรับหนังสือนำส่งราชการ
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">ส่วนราชการ (office)</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.docOffice || ''}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, docOffice: e.target.value }))}
                              placeholder="เช่น โรงเรียนสวนกุหลาบวิทยาลัย"
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">ที่อยู่ส่วนราชการ (address)</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.docAddress || ''}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, docAddress: e.target.value }))}
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">ที่ (number)</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.docNumber || ''}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, docNumber: e.target.value }))}
                              placeholder="เช่น ศธ 04001/"
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">วันที่ (date)</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.docDate || ''}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, docDate: e.target.value }))}
                              placeholder="เช่น 1 กรกฎาคม 2567"
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-semibold text-slate-600 mb-1">เรื่อง (subject)</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.docSubject || ''}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, docSubject: e.target.value }))}
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-semibold text-slate-600 mb-1">เรียน (head)</label>
                            <input
                              type="text"
                              value={schoolProfileInputs.docHead || ''}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, docHead: e.target.value }))}
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-semibold text-slate-600 mb-1">สิ่งที่ส่งมาด้วย (attachment)</label>
                            <textarea
                              rows={2}
                              value={schoolProfileInputs.docAttachment || getDynamicAttachmentText()}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, docAttachment: e.target.value }))}
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-semibold text-slate-600 mb-1">ข้อความเนื้อหา (body_text)</label>
                            <textarea
                              rows={3}
                              value={schoolProfileInputs.docBody || getDynamicBodyText()}
                              onChange={(e) => setSchoolProfileInputs(prev => ({ ...prev, docBody: e.target.value }))}
                              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Form section 4: Teacher Registration QR */}
                      <div className="space-y-4 pt-4 border-t border-slate-100">
                        <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2 text-md flex items-center gap-2">
                          <Users size={18} className="text-amber-500" /> ระบบลงทะเบียนผู้บังคับบัญชาลูกเสือ (สำหรับครู)
                        </h4>
                        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-8">
                          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 shrink-0">
                            <QRCodeSVG 
                              value={typeof window !== 'undefined' ? `${window.location.origin}/teacher-register?schoolId=${selectedSchoolId}` : ''}
                              size={150} 
                              level="H" 
                            />
                          </div>
                          <div className="space-y-3 flex-1 text-center md:text-left">
                            <h5 className="font-bold text-lg text-slate-800">เชิญครูกรอกข้อมูล สลช.2 ด้วยตนเอง</h5>
                            <p className="text-slate-600 text-sm">
                              สแกน QR Code นี้ หรือส่งลิงก์ด้านล่างให้ครู เพื่อให้ครูกรอกข้อมูลประวัติส่วนตัวและคุณวุฒิทางลูกเสือด้วยตนเอง ข้อมูลจะถูกบันทึกเข้าฐานข้อมูลโรงเรียนอัตโนมัติ สำหรับใช้จัดทำแบบฟอร์ม สลช.1 และ สลช.2
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <input 
                                type="text" 
                                readOnly 
                                value={typeof window !== 'undefined' ? `${window.location.origin}/teacher-register?schoolId=${selectedSchoolId}` : ''}
                                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-500 focus:outline-none"
                              />
                              <button 
                                onClick={(e) => {
                                  e.preventDefault();
                                  navigator.clipboard.writeText(`${window.location.origin}/teacher-register?schoolId=${selectedSchoolId}`);
                                  alert('คัดลอกลิงก์แล้ว');
                                }}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold whitespace-nowrap transition-colors"
                              >
                                คัดลอกลิงก์
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* VIEW: GROUP/UNIT SETUP SYSTEM */}
              {activeTab === 'group_setup' && ['school', 'admin'].includes(user?.role) && (
                <div className="space-y-8">
                  {(!schoolProfileInputs.directorName || !schoolProfileInputs.address) && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-r-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex gap-4">
                        <div className="bg-red-100 text-red-600 p-3 rounded-full shrink-0 h-fit">
                          <AlertTriangle size={24} />
                        </div>
                        <div>
                          <h3 className="font-bold text-red-800 text-lg">กรุณาตั้งค่าข้อมูลพื้นฐานโรงเรียน</h3>
                          <p className="text-sm text-red-600 mt-1">
                            คุณยังไม่ได้ระบุข้อมูลที่จำเป็น (เช่น ที่อยู่โรงเรียน, ชื่อผู้อำนวยการ) ซึ่งต้องใช้ในการสร้างแบบฟอร์มเอกสาร 
                            กรุณากรอกข้อมูลให้ครบถ้วนก่อนเริ่มใช้งานระบบ
                          </p>
                        </div>
                      </div>
                      <button 
                        onClick={() => setActiveTab('school_profile')}
                        className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg transition-colors shrink-0 whitespace-nowrap"
                      >
                        ไปที่ตั้งค่าข้อมูลโรงเรียน
                      </button>
                    </div>
                  )}
                  {/* Banner */}
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl p-6 md:p-8 shadow-lg border border-blue-500/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
                    <div className="absolute right-0 top-0 text-white/10 translate-x-12 -translate-y-12">
                      <Users size={200} />
                    </div>
                    <div className="space-y-2 relative z-10 font-sarabun">
                      <div className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full text-xs font-bold border border-white/20">
                        <Users size={12} />
                        <span>Scout Group & Unit Setup</span>
                      </div>
                      <h2 className="text-2xl font-black md:text-3xl text-yellow-300">ขอตั้งกลุ่ม/กอง และผู้บังคับบัญชา</h2>
                      <p className="text-sm text-blue-100 font-semibold max-w-xl">
                        ระบบจัดทำ สลช.1 และ สลช.2 อัตโนมัติ เพียงกรอกข้อมูล ระบบจะดึงข้อมูลทั้งหมดไปสร้างแบบฟอร์มเอกสารและหนังสือนำส่งให้ทันที
                      </p>
                    </div>
                  </div>
                  
                  <div className="max-w-4xl mx-auto">
                    {/* Stepper */}
                    <div className="flex items-center justify-between mb-8 relative">
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 -z-10 rounded-full overflow-hidden">
                        <div className={`h-full bg-blue-600 transition-all duration-500 ${groupSetupStep === 1 ? 'w-0' : groupSetupStep === 2 ? 'w-1/2' : 'w-full'}`}></div>
                      </div>
                      {[
                        { step: 1, label: 'ข้อมูลกลุ่ม/กอง' },
                        { step: 2, label: 'รายชื่อผู้บังคับบัญชา' },
                        { step: 3, label: 'พิมพ์เอกสาร & ยื่นคำร้อง' }
                      ].map((s) => (
                        <div key={s.step} className="flex flex-col items-center gap-2">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm transition-all shadow-sm ${
                            groupSetupStep >= s.step 
                              ? 'bg-blue-600 text-white border-2 border-blue-600' 
                              : 'bg-white text-slate-400 border-2 border-slate-200'
                          }`}>
                            {groupSetupStep > s.step ? <Check size={20} /> : s.step}
                          </div>
                          <span className={`text-xs font-bold ${groupSetupStep >= s.step ? 'text-blue-700' : 'text-slate-400'}`}>
                            {s.label}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6 md:p-8 min-h-[400px]">
                      {groupSetupStep === 1 && (
                        <div className="space-y-6">
                           <h3 className="text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                             <School className="text-blue-600" size={20} />
                             <span>1. ข้อมูลการขอตั้งกลุ่ม และกองลูกเสือ</span>
                           </h3>
                           <div className="space-y-4 mb-8">
                             <div className="flex justify-between items-end border-b border-blue-100 pb-2">
                               <h4 className="font-bold text-slate-800">กลุ่มลูกเสือที่ขอตั้ง</h4>
                               <button 
                                 type="button"
                                 onClick={() => setGroupSetupData(prev => ({
                                   ...prev, 
                                   requestGroup: true,
                                   groups: [...(prev.groups || []), { groupNumber: (prev.groups?.length || 0) + 1 }]
                                 }))}
                                 className="text-xs bg-slate-900 hover:bg-blue-600 text-white px-3 py-1.5 rounded-lg flex items-center gap-1 font-bold transition-colors"
                               >
                                 <Plus size={14} /> เพิ่มกลุ่มลูกเสือ
                               </button>
                             </div>
                             
                             {!(groupSetupData.groups && groupSetupData.groups.length > 0) ? (
                               <div className="text-center py-6 bg-slate-50 rounded-xl border border-slate-200 border-dashed">
                                 <p className="text-sm text-slate-500">ยังไม่มีข้อมูลกลุ่มลูกเสือ (กดเพิ่มกลุ่มลูกเสือ หากต้องการขอจัดตั้งกลุ่ม)</p>
                               </div>
                             ) : (
                               <div className="space-y-3">
                                 {groupSetupData.groups.map((group, idx) => (
                                   <div key={`group-${idx}`} className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg border border-slate-200">
                                     <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                                       {idx + 1}
                                     </div>
                                     <div className="flex-1 flex flex-col sm:flex-row gap-4">
                                       <div className="w-full sm:w-1/2">
                                         <label className="text-[10px] font-bold text-slate-500 uppercase">กลุ่มที่</label>
                                         <input 
                                           type="number"
                                           min="1"
                                           value={group.groupNumber}
                                           onChange={(e) => {
                                             const newGroups = [...groupSetupData.groups];
                                             newGroups[idx].groupNumber = parseInt(e.target.value) || 1;
                                             setGroupSetupData(prev => ({...prev, groups: newGroups}));
                                           }}
                                           className="w-full border-b border-slate-200 py-2 text-sm focus:outline-none focus:border-blue-600 bg-transparent font-semibold"
                                         />
                                       </div>
                                     </div>
                                     <button 
                                       type="button"
                                       onClick={() => {
                                         const newGroups = [...groupSetupData.groups];
                                         newGroups.splice(idx, 1);
                                         setGroupSetupData(prev => ({
                                           ...prev, 
                                           groups: newGroups,
                                           requestGroup: newGroups.length > 0
                                         }));
                                       }}
                                       className="text-slate-400 hover:text-red-500 transition-colors p-2"
                                     >
                                       <Trash2 size={18} />
                                     </button>
                                   </div>
                                 ))}
                               </div>
                             )}
                           </div>

                           <div className="space-y-4">
                             <div className="flex justify-between items-end border-b border-slate-100 pb-2">
                               <h4 className="font-bold text-slate-800">กองลูกเสือที่ขอตั้ง</h4>
                               <button 
                                 onClick={() => setGroupSetupData(prev => ({...prev, units: [...prev.units, { type: 'สามัญ', unitNumber: prev.units.length + 1, scoutType: 'ลูกเสือ', groupNumber: 1, branch: 'เสนา' }]}))}
                                 className="text-xs bg-slate-900 hover:bg-blue-600 text-white px-3 py-1.5 rounded-lg flex items-center gap-1 font-bold transition-colors"
                               >
                                 <Plus size={14} /> เพิ่มกองลูกเสือ
                               </button>
                             </div>

                             {groupSetupData.units.length === 0 ? (
                               <div className="text-center py-8 text-slate-400 text-sm">ยังไม่มีกองลูกเสือที่ขอตั้ง กรุณากดปุ่มเพิ่ม</div>
                             ) : (
                               groupSetupData.units.map((unit, idx) => (
                                 <div key={idx} className="flex flex-col sm:flex-row gap-3 p-4 border border-slate-200 rounded-xl items-center relative group hover:border-blue-300">
                                   <div className="w-full sm:w-1/5">
                                     <label className="text-[10px] font-bold text-slate-500 uppercase">ประเภทกอง</label>
                                     <select 
                                       value={unit.type}
                                       onChange={(e) => {
                                         const newUnits = [...groupSetupData.units];
                                         newUnits[idx].type = e.target.value;
                                         setGroupSetupData(prev => ({...prev, units: newUnits}));
                                       }}
                                       className="w-full border-b border-slate-200 py-2 text-sm focus:outline-none focus:border-blue-600 bg-transparent font-semibold"
                                     >
                                       <option value="สำรอง">ลูกเสือสำรอง (ป.1-ป.3)</option>
                                       <option value="สามัญ">ลูกเสือสามัญ (ป.4-ป.6)</option>
                                       <option value="สามัญรุ่นใหญ่">ลูกเสือสามัญรุ่นใหญ่ (ม.1-ม.3)</option>
                                       <option value="วิสามัญ">ลูกเสือวิสามัญ (ม.ปลาย/ปวช.)</option>
                                     </select>
                                   </div>
                                   <div className="w-full sm:w-1/5">
                                     <label className="text-[10px] font-bold text-slate-500 uppercase">ชนิดลูกเสือ</label>
                                     <select 
                                       value={unit.scoutType}
                                       onChange={(e) => {
                                         const newUnits = [...groupSetupData.units];
                                         newUnits[idx].scoutType = e.target.value;
                                         setGroupSetupData(prev => ({...prev, units: newUnits}));
                                       }}
                                       className="w-full border-b border-slate-200 py-2 text-sm focus:outline-none focus:border-blue-600 bg-transparent font-semibold"
                                     >
                                       <option value="ลูกเสือ">ลูกเสือ</option>
                                       <option value="เนตรนารี">เนตรนารี</option>
                                     </select>
                                   </div>
                                   <div className="w-full sm:w-1/5">
                                     <label className="text-[10px] font-bold text-slate-500 uppercase">กลุ่มที่</label>
                                     <input 
                                       type="number"
                                       min="1"
                                       value={unit.groupNumber || 1}
                                       onChange={(e) => {
                                         const newUnits = [...groupSetupData.units];
                                         newUnits[idx].groupNumber = parseInt(e.target.value) || 1;
                                         setGroupSetupData(prev => ({...prev, units: newUnits}));
                                       }}
                                       className="w-full border-b border-slate-200 py-2 text-sm focus:outline-none focus:border-blue-600 bg-transparent font-semibold"
                                     />
                                   </div>
                                   <div className="w-full sm:w-1/5">
                                     <label className="text-[10px] font-bold text-slate-500 uppercase">กองที่</label>
                                     <input 
                                       type="number"
                                       min="1"
                                       value={unit.unitNumber}
                                       onChange={(e) => {
                                         const newUnits = [...groupSetupData.units];
                                         newUnits[idx].unitNumber = parseInt(e.target.value) || 1;
                                         setGroupSetupData(prev => ({...prev, units: newUnits}));
                                       }}
                                       className="w-full border-b border-slate-200 py-2 text-sm focus:outline-none focus:border-blue-600 bg-transparent font-semibold"
                                     />
                                   </div>
                                   <div className="w-full sm:w-1/5">
                                     <label className="text-[10px] font-bold text-slate-500 uppercase">เหล่า</label>
                                     <select 
                                       value={unit.branch || 'เสนา'}
                                       onChange={(e) => {
                                         const newUnits = [...groupSetupData.units];
                                         newUnits[idx].branch = e.target.value;
                                         setGroupSetupData(prev => ({...prev, units: newUnits}));
                                       }}
                                       className="w-full border-b border-slate-200 py-2 text-sm focus:outline-none focus:border-blue-600 bg-transparent font-semibold"
                                     >
                                       <option value="เสนา">เสนา</option>
                                       <option value="สมุทร">สมุทร</option>
                                       <option value="อากาศ">อากาศ</option>
                                     </select>
                                   </div>
                                   <button 
                                     onClick={() => {
                                       const newUnits = groupSetupData.units.filter((_, i) => i !== idx);
                                       setGroupSetupData(prev => ({...prev, units: newUnits}));
                                     }}
                                     className="absolute -right-2 -top-2 bg-rose-100 text-rose-600 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                   >
                                     <X size={14} />
                                   </button>
                                 </div>
                               ))
                             )}
                           </div>
                           <div className="flex justify-between pt-6">
                             <button 
                               onClick={saveGroupSetupDraft}
                               className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-6 rounded-xl flex items-center gap-2 transition-all border border-slate-200"
                             >
                               <Save size={18} />
                               <span>บันทึกร่าง</span>
                             </button>
                             <button 
                               disabled={!groupSetupData.requestGroup && groupSetupData.units.length === 0}
                               onClick={() => setGroupSetupStep(2)}
                               className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                             >
                               <span>ถัดไป</span>
                               <ChevronRight size={18} />
                             </button>
                           </div>
                        </div>
                      )}

                      {groupSetupStep === 2 && (
                        <div className="space-y-6">
                           <h3 className="text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                             <User className="text-blue-600" size={20} />
                             <span>2. รายชื่อผู้บังคับบัญชาลูกเสือที่ขอแต่งตั้ง</span>
                           </h3>
                           
                           {/* QR Code Modal */}
                           {groupSetupData.showTeacherQrModal && (
                             <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                               <div className="bg-white rounded-3xl p-8 max-w-sm w-full relative shadow-2xl animate-in fade-in zoom-in duration-200">
                                 <button 
                                   onClick={() => setGroupSetupData(prev => ({...prev, showTeacherQrModal: false}))}
                                   className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"
                                 >
                                   <X size={24} />
                                 </button>
                                 <div className="text-center space-y-4">
                                   <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                                     <User size={32} />
                                   </div>
                                   <h3 className="text-xl font-black text-slate-900">แสกนเพื่อลงทะเบียน</h3>
                                   <p className="text-sm text-slate-500">
                                     ให้ครูที่ต้องการขอแต่งตั้งแสกน QR Code นี้เพื่อกรอกข้อมูลประวัติส่วนตัวสำหรับ สลช.2
                                   </p>
                                   <div className="flex justify-center p-4 bg-slate-50 rounded-2xl border border-slate-100 my-4">
                                     <QRCodeSVG value={`${typeof window !== 'undefined' ? window.location.origin : ''}/teacher-register?schoolId=${selectedSchoolId}`} size={200} />
                                   </div>
                                   <div className="flex flex-col gap-2">
                                     <p className="text-xs font-bold text-slate-500 truncate px-2 py-2 bg-slate-50 rounded-lg border border-slate-200">
                                       {typeof window !== 'undefined' ? window.location.origin : ''}/teacher-register?schoolId={selectedSchoolId}
                                     </p>
                                     <div className="flex gap-2 justify-center mt-2">
                                       <button 
                                          onClick={() => {
                                            const url = `${typeof window !== 'undefined' ? window.location.origin : ''}/teacher-register?schoolId=${selectedSchoolId}`;
                                            navigator.clipboard.writeText(url);
                                            alert('คัดลอกลิงก์สำเร็จ!');
                                          }}
                                          className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-xs py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-1 transition-colors"
                                        >
                                          <Copy size={14} /> คัดลอกลิงก์
                                       </button>
                                       <button 
                                          onClick={() => {
                                            const url = `${typeof window !== 'undefined' ? window.location.origin : ''}/teacher-register?schoolId=${selectedSchoolId}`;
                                            const text = encodeURIComponent(`ขอเชิญครูลงทะเบียนผู้บังคับบัญชาลูกเสือผ่านลิงก์นี้:\n${url}`);
                                            window.open(`https://line.me/R/msg/text/?${text}`, '_blank');
                                          }}
                                          className="flex-1 bg-[#00B900] hover:bg-[#009900] text-white text-xs py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-1 transition-colors"
                                        >
                                          <Share2 size={14} /> แชร์ผ่าน LINE
                                       </button>
                                     </div>
                                   </div>
                                 </div>
                               </div>
                             </div>
                           )}

                           <div className="flex justify-between items-end border-b border-slate-100 pb-2">
                             <p className="text-sm text-slate-500">กรอกข้อมูลหรือดึงรายชื่อครูที่ลงทะเบียนผ่าน QR Code เพื่อจัดทำ สลช.2</p>
                             <div className="flex gap-2">
                               <button 
                                 onClick={() => setGroupSetupData(prev => ({...prev, showTeacherQrModal: true}))}
                                 className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg flex items-center gap-1 font-bold transition-colors border border-slate-200"
                               >
                                 <QRCodeSVG value="qr" size={14} className="opacity-50" /> QR Code ให้ครูกรอก
                               </button>
                               <button 
                                 onClick={() => {
                                   const imported = getTeachers();
                                   const mySchoolTeachers = imported.filter(t => t.schoolId === selectedSchoolId);
                                   if (mySchoolTeachers.length > 0) {
                                     // Filter out those already in the roster by citizenId
                                     const existingIds = groupSetupData.commanders.map(c => c.citizenId);
                                     const newCmds = mySchoolTeachers
                                       .filter(t => !existingIds.includes(t.citizenId))
                                       .map(t => ({
                                         name: t.name,
                                         positionCategory: '3',
                                         positionLevel: 'ผู้กำกับกองลูกเสือ',
                                         positionScoutType: 'ลูกเสือสามัญรุ่นใหญ่',
                                         positionGroup: '1',
                                         positionTroop: '1',
                                         position: 'ผู้กำกับกองลูกเสือสามัญรุ่นใหญ่ กองที่ 1 กลุ่มที่ 1',
                                         scoutQualifications: t.scoutQualification,
                                         citizenId: t.citizenId,
                                         birthDate: t.birthDate,
                                         address: t.address,
                                         phone: t.phone
                                       }));
                                     
                                     if (newCmds.length > 0) {
                                       setGroupSetupData(prev => ({...prev, commanders: [...prev.commanders, ...newCmds]}));
                                       alert(`ดึงข้อมูลครูสำเร็จ ${newCmds.length} รายการ (โปรดระบุตำแหน่งที่ขอแต่งตั้ง)`);
                                     } else {
                                       alert("ข้อมูลครูทั้งหมดถูกดึงมาแล้ว");
                                     }
                                   } else {
                                     alert("ยังไม่มีครูลงทะเบียนในระบบ กรุณาแชร์ QR Code ให้ครูลงทะเบียน");
                                   }
                                 }}
                                 className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1.5 rounded-lg flex items-center gap-1 font-bold transition-colors border border-blue-200"
                               >
                                 <Download size={14} /> ดึงข้อมูลครูที่ลงทะเบียน
                               </button>
                               <button 
                                 onClick={() => setGroupSetupData(prev => ({...prev, commanders: [...prev.commanders, { name: '', positionCategory: '3', positionLevel: 'ผู้กำกับกองลูกเสือ', positionScoutType: 'ลูกเสือสามัญรุ่นใหญ่', positionGroup: '1', positionTroop: '1', position: 'ผู้กำกับกองลูกเสือสามัญรุ่นใหญ่ กองที่ 1 กลุ่มที่ 1', scoutQualifications: 'B.T.C.', citizenId: '', birthDate: '', address: '', phone: '' }]}))}
                                 className="text-xs bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg flex items-center gap-1 font-bold transition-colors"
                               >
                                 <Plus size={14} /> เพิ่มรายชื่อเอง
                               </button>
                             </div>
                           </div>

                           <div className="space-y-3">
                             {groupSetupData.commanders.length === 0 ? (
                               <div className="text-center py-8 text-slate-400 text-sm">ยังไม่มีรายชื่อผู้บังคับบัญชา กรุณากดปุ่มเพิ่ม</div>
                             ) : (
                               groupSetupData.commanders.map((cmd, idx) => (
                                 <div key={idx} className="flex flex-col gap-3 p-4 border border-slate-200 rounded-xl relative group bg-white shadow-sm hover:shadow-md transition-shadow">
                                   <div className="flex flex-col sm:flex-row gap-3">
                                     <div className="w-full sm:w-2/5">
                                       <label className="text-[10px] font-bold text-slate-500 uppercase">ชื่อ-นามสกุล</label>
                                       <input 
                                         type="text"
                                         placeholder="เช่น นายสมชาย ใจดี"
                                         value={cmd.name || ''}
                                         onChange={(e) => {
                                           const newCmds = [...groupSetupData.commanders];
                                           newCmds[idx].name = e.target.value;
                                           setGroupSetupData(prev => ({...prev, commanders: newCmds}));
                                         }}
                                         className="w-full border-b border-slate-200 py-2 text-sm focus:outline-none focus:border-blue-600 bg-transparent font-semibold"
                                       />
                                     </div>
                                     <div className="w-full sm:w-2/5 space-y-2 border border-slate-100 p-2 rounded-lg bg-slate-50/50">
                                       <div>
                                         <label className="text-[10px] font-bold text-slate-500 uppercase">ประเภทตำแหน่ง</label>
                                         <select 
                                           value={cmd.positionCategory || '3'}
                                           onChange={(e) => {
                                             const cat = e.target.value;
                                             const newCmds = [...groupSetupData.commanders];
                                             newCmds[idx].positionCategory = cat;
                                             if (cat === '1') newCmds[idx].positionLevel = 'ผู้อำนวยการลูกเสือโรงเรียน';
                                             if (cat === '2') newCmds[idx].positionLevel = 'ผู้กำกับกลุ่มลูกเสือ';
                                             if (cat === '3') newCmds[idx].positionLevel = 'ผู้กำกับกองลูกเสือ';
                                             
                                             const type = newCmds[idx].positionType || 'ลูกเสือ';
                                             const level = newCmds[idx].positionLevel.replace('ลูกเสือ', type);
                                             
                                             if (cat === '1') newCmds[idx].position = level;
                                             if (cat === '2') newCmds[idx].position = `${level} กลุ่มที่ ${newCmds[idx].positionGroup || '1'}`;
                                             if (cat === '3') newCmds[idx].position = `${level}${newCmds[idx].positionScoutType ? newCmds[idx].positionScoutType.replace('ลูกเสือ', '') : 'สามัญรุ่นใหญ่'} กองที่ ${newCmds[idx].positionTroop || '1'} กลุ่มที่ ${newCmds[idx].positionGroup || '1'}`;
                                             
                                             setGroupSetupData(prev => ({...prev, commanders: newCmds}));
                                           }}
                                           className="w-full border-b border-slate-200 py-1 text-sm focus:outline-none focus:border-blue-600 bg-transparent font-semibold text-blue-700"
                                         >
                                           <option value="1">ผู้อำนวยการ/รองผู้อำนวยการ</option>
                                           <option value="2">ผู้กำกับ/รองผู้กำกับกลุ่ม</option>
                                           <option value="3">ผู้กำกับ/รองผู้กำกับกอง</option>
                                         </select>
                                       </div>

                                       <div className="grid grid-cols-2 gap-2">
                                         <div>
                                           <label className="text-[10px] font-bold text-slate-500 uppercase">ชนิด</label>
                                           <select 
                                             value={cmd.positionType || 'ลูกเสือ'}
                                             onChange={(e) => {
                                               const newCmds = [...groupSetupData.commanders];
                                               newCmds[idx].positionType = e.target.value;
                                               const cat = newCmds[idx].positionCategory || '3';
                                               const type = e.target.value;
                                               const levelTemplate = newCmds[idx].positionLevel || (cat === '1' ? 'ผู้อำนวยการลูกเสือโรงเรียน' : cat === '2' ? 'ผู้กำกับกลุ่มลูกเสือ' : 'ผู้กำกับกองลูกเสือ');
                                               const level = levelTemplate.replace('ลูกเสือ', type);
                                               
                                               if (cat === '1') newCmds[idx].position = level;
                                               if (cat === '2') newCmds[idx].position = `${level} กลุ่มที่ ${newCmds[idx].positionGroup || '1'}`;
                                               if (cat === '3') newCmds[idx].position = `${level}${newCmds[idx].positionScoutType ? newCmds[idx].positionScoutType.replace('ลูกเสือ', '') : 'สามัญรุ่นใหญ่'} กองที่ ${newCmds[idx].positionTroop || '1'} กลุ่มที่ ${newCmds[idx].positionGroup || '1'}`;
                                               
                                               setGroupSetupData(prev => ({...prev, commanders: newCmds}));
                                             }}
                                             className="w-full border-b border-slate-200 py-1 text-xs focus:outline-none focus:border-blue-600 bg-transparent font-semibold truncate"
                                           >
                                             <option value="ลูกเสือ">ลูกเสือ</option>
                                             <option value="เนตรนารี">เนตรนารี</option>
                                           </select>
                                         </div>

                                         <div className={(cmd.positionCategory === '1') ? "col-span-2" : ""}>
                                           <label className="text-[10px] font-bold text-slate-500 uppercase">ตำแหน่ง</label>
                                           <select 
                                             value={cmd.positionLevel || ''}
                                             onChange={(e) => {
                                               const newCmds = [...groupSetupData.commanders];
                                               newCmds[idx].positionLevel = e.target.value;
                                               const cat = newCmds[idx].positionCategory || '3';
                                               const type = newCmds[idx].positionType || 'ลูกเสือ';
                                               const level = e.target.value.replace('ลูกเสือ', type);

                                               if (cat === '1') newCmds[idx].position = level;
                                               if (cat === '2') newCmds[idx].position = `${level} กลุ่มที่ ${newCmds[idx].positionGroup || '1'}`;
                                               if (cat === '3') newCmds[idx].position = `${level}${newCmds[idx].positionScoutType ? newCmds[idx].positionScoutType.replace('ลูกเสือ', '') : 'สามัญรุ่นใหญ่'} กองที่ ${newCmds[idx].positionTroop || '1'} กลุ่มที่ ${newCmds[idx].positionGroup || '1'}`;
                                               setGroupSetupData(prev => ({...prev, commanders: newCmds}));
                                             }}
                                             className="w-full border-b border-slate-200 py-1 text-xs focus:outline-none focus:border-blue-600 bg-transparent font-semibold truncate"
                                           >
                                             {cmd.positionCategory === '1' && (
                                               <>
                                                 <option value="ผู้อำนวยการลูกเสือโรงเรียน">ผู้อำนวยการลูกเสือโรงเรียน</option>
                                                 <option value="รองผู้อำนวยการลูกเสือโรงเรียน">รองผู้อำนวยการลูกเสือโรงเรียน</option>
                                               </>
                                             )}
                                             {cmd.positionCategory === '2' && (
                                               <>
                                                 <option value="ผู้กำกับกลุ่มลูกเสือ">ผู้กำกับกลุ่ม</option>
                                                 <option value="รองผู้กำกับกลุ่มลูกเสือ">รองผู้กำกับกลุ่ม</option>
                                               </>
                                             )}
                                             {(cmd.positionCategory === '3' || !cmd.positionCategory) && (
                                               <>
                                                 <option value="ผู้กำกับกองลูกเสือ">ผู้กำกับกอง</option>
                                                 <option value="รองผู้กำกับกองลูกเสือ">รองผู้กำกับกอง</option>
                                               </>
                                             )}
                                           </select>
                                         </div>

                                         {(cmd.positionCategory === '3' || !cmd.positionCategory) && (
                                           <div>
                                             <label className="text-[10px] font-bold text-slate-500 uppercase">ประเภท</label>
                                             <select 
                                               value={cmd.positionScoutType || 'ลูกเสือสามัญรุ่นใหญ่'}
                                               onChange={(e) => {
                                                 const newCmds = [...groupSetupData.commanders];
                                                 newCmds[idx].positionScoutType = e.target.value;
                                                 const cat = newCmds[idx].positionCategory || '3';
                                                 const type = newCmds[idx].positionType || 'ลูกเสือ';
                                                 const levelTemplate = newCmds[idx].positionLevel || 'ผู้กำกับกองลูกเสือ';
                                                 const level = levelTemplate.replace('ลูกเสือ', type);

                                                 newCmds[idx].position = `${level}${e.target.value.replace('ลูกเสือ', '')} กองที่ ${newCmds[idx].positionTroop || '1'} กลุ่มที่ ${newCmds[idx].positionGroup || '1'}`;
                                                 setGroupSetupData(prev => ({...prev, commanders: newCmds}));
                                               }}
                                               className="w-full border-b border-slate-200 py-1 text-xs focus:outline-none focus:border-blue-600 bg-transparent font-semibold truncate"
                                             >
                                               <option value="ลูกเสือสำรอง">สำรอง</option>
                                               <option value="ลูกเสือสามัญ">สามัญ</option>
                                               <option value="ลูกเสือสามัญรุ่นใหญ่">สามัญรุ่นใหญ่</option>
                                               <option value="ลูกเสือวิสามัญ">วิสามัญ</option>
                                             </select>
                                           </div>
                                         )}

                                         {((cmd.positionCategory === '2') || (cmd.positionCategory === '3' || !cmd.positionCategory)) && (
                                           <div>
                                             <label className="text-[10px] font-bold text-slate-500 uppercase">กลุ่มที่</label>
                                             <input 
                                               type="number" min="1"
                                               value={cmd.positionGroup || ''}
                                               onChange={(e) => {
                                                 const newCmds = [...groupSetupData.commanders];
                                                 newCmds[idx].positionGroup = e.target.value;
                                                 const cat = newCmds[idx].positionCategory || '3';
                                                 const type = newCmds[idx].positionType || 'ลูกเสือ';
                                                 const levelTemplate = newCmds[idx].positionLevel || (cat === '2' ? 'ผู้กำกับกลุ่มลูกเสือ' : 'ผู้กำกับกองลูกเสือ');
                                                 const level = levelTemplate.replace('ลูกเสือ', type);

                                                 if (cat === '2') {
                                                   newCmds[idx].position = `${level} กลุ่มที่ ${e.target.value || '1'}`;
                                                 } else {
                                                   newCmds[idx].position = `${level}${newCmds[idx].positionScoutType ? newCmds[idx].positionScoutType.replace('ลูกเสือ', '') : 'สามัญรุ่นใหญ่'} กองที่ ${newCmds[idx].positionTroop || '1'} กลุ่มที่ ${e.target.value || '1'}`;
                                                 }
                                                 setGroupSetupData(prev => ({...prev, commanders: newCmds}));
                                               }}
                                               className="w-full border-b border-slate-200 py-1 text-xs focus:outline-none focus:border-blue-600 bg-transparent font-semibold"
                                             />
                                           </div>
                                         )}

                                         {(cmd.positionCategory === '3' || !cmd.positionCategory) && (
                                           <div>
                                             <label className="text-[10px] font-bold text-slate-500 uppercase">กองที่</label>
                                             <input 
                                               type="number" min="1"
                                               value={cmd.positionTroop || ''}
                                               onChange={(e) => {
                                                 const newCmds = [...groupSetupData.commanders];
                                                 newCmds[idx].positionTroop = e.target.value;
                                                 const cat = newCmds[idx].positionCategory || '3';
                                                 const type = newCmds[idx].positionType || 'ลูกเสือ';
                                                 const levelTemplate = newCmds[idx].positionLevel || 'ผู้กำกับกองลูกเสือ';
                                                 const level = levelTemplate.replace('ลูกเสือ', type);

                                                 newCmds[idx].position = `${level}${newCmds[idx].positionScoutType ? newCmds[idx].positionScoutType.replace('ลูกเสือ', '') : 'สามัญรุ่นใหญ่'} กองที่ ${e.target.value || '1'} กลุ่มที่ ${newCmds[idx].positionGroup || '1'}`;
                                                 setGroupSetupData(prev => ({...prev, commanders: newCmds}));
                                               }}
                                               className="w-full border-b border-slate-200 py-1 text-xs focus:outline-none focus:border-blue-600 bg-transparent font-semibold"
                                             />
                                           </div>
                                         )}
                                       </div>
                                       
                                       <div className="pt-1">
                                          <p className="text-[9px] text-slate-400">ผลลัพธ์ที่จะแสดงในเอกสาร:</p>
                                          <p className="text-xs font-bold text-slate-700 bg-white p-1 rounded border border-slate-200">{cmd.position || '-'}</p>
                                       </div>
                                     </div>
                                     <div className="w-full sm:w-1/5">
                                       <label className="text-[10px] font-bold text-slate-500 uppercase">วุฒิลูกเสือ</label>
                                       <select
                                         value={cmd.scoutQualifications || 'ไม่มีคุณวุฒิ'}
                                         onChange={(e) => {
                                           const newCmds = [...groupSetupData.commanders];
                                           newCmds[idx].scoutQualifications = e.target.value;
                                           setGroupSetupData(prev => ({...prev, commanders: newCmds}));
                                         }}
                                         className="w-full border-b border-slate-200 py-2 text-sm focus:outline-none focus:border-blue-600 bg-transparent font-semibold"
                                       >
                                          <option value="ไม่มีคุณวุฒิ">ไม่มีคุณวุฒิ</option>
                                          <option value="B.T.C. (ขั้นความรู้เบื้องต้น)">B.T.C. (ขั้นความรู้เบื้องต้น)</option>
                                          <option value="วูดแบดจ์ 1 ท่อน (ขั้นความรู้ทั่วไป)">วูดแบดจ์ 1 ท่อน (ขั้นความรู้ทั่วไป)</option>
                                          <option value="A.T.C. (ขั้นความรู้ชั้นสูง)">A.T.C. (ขั้นความรู้ชั้นสูง)</option>
                                          <option value="วูดแบดจ์ 2 ท่อน">วูดแบดจ์ 2 ท่อน</option>
                                          <option value="วูดแบดจ์ 3 ท่อน (A.L.T.)">วูดแบดจ์ 3 ท่อน (A.L.T.)</option>
                                          <option value="วูดแบดจ์ 4 ท่อน (L.T.)">วูดแบดจ์ 4 ท่อน (L.T.)</option>
                                       </select>
                                     </div>
                                   </div>
                                   
                                   {/* Extra fields for สลช.2 Manual Entry */}
                                   <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2 mt-2 border-t border-slate-100">
                                      <div>
                                       <label className="text-[10px] font-bold text-slate-500 uppercase">เลข ปชช. (13 หลัก)</label>
                                       <input 
                                         type="text"
                                         maxLength={13}
                                         value={cmd.citizenId || ''}
                                         onChange={(e) => {
                                           const newCmds = [...groupSetupData.commanders];
                                           newCmds[idx].citizenId = e.target.value;
                                           setGroupSetupData(prev => ({...prev, commanders: newCmds}));
                                         }}
                                         className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-blue-600"
                                       />
                                     </div>
                                     <div>
                                       <label className="text-[10px] font-bold text-slate-500 uppercase">วันเกิด</label>
                                       <input 
                                         type="date"
                                         value={cmd.birthDate || ''}
                                         onChange={(e) => {
                                           const newCmds = [...groupSetupData.commanders];
                                           newCmds[idx].birthDate = e.target.value;
                                           setGroupSetupData(prev => ({...prev, commanders: newCmds}));
                                         }}
                                         className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-blue-600"
                                       />
                                     </div>
                                     <div>
                                       <label className="text-[10px] font-bold text-slate-500 uppercase">เบอร์โทร</label>
                                       <input 
                                         type="text"
                                         value={cmd.phone || ''}
                                         onChange={(e) => {
                                           const newCmds = [...groupSetupData.commanders];
                                           newCmds[idx].phone = e.target.value;
                                           setGroupSetupData(prev => ({...prev, commanders: newCmds}));
                                         }}
                                         className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-blue-600"
                                       />
                                     </div>
                                     <div>
                                       <label className="text-[10px] font-bold text-slate-500 uppercase">ที่อยู่</label>
                                       <input 
                                         type="text"
                                         value={cmd.address || ''}
                                         onChange={(e) => {
                                           const newCmds = [...groupSetupData.commanders];
                                           newCmds[idx].address = e.target.value;
                                           setGroupSetupData(prev => ({...prev, commanders: newCmds}));
                                         }}
                                         className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-blue-600"
                                       />
                                     </div>
                                   </div>

                                   <button 
                                     onClick={() => {
                                       const newCmds = groupSetupData.commanders.filter((_, i) => i !== idx);
                                       setGroupSetupData(prev => ({...prev, commanders: newCmds}));
                                     }}
                                     className="absolute -right-2 -top-2 bg-rose-100 text-rose-600 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                   >
                                     <X size={14} />
                                   </button>
                                 </div>
                               ))
                             )}
                           </div>
                           
                           <div className="flex justify-between pt-6 border-t border-slate-100">
                             <div className="flex gap-3">
                               <button 
                                 onClick={() => setGroupSetupStep(1)}
                                 className="text-slate-500 hover:text-slate-800 font-bold py-3 px-6 rounded-xl flex items-center gap-2 transition-colors"
                               >
                                 <ArrowLeft size={18} />
                                 <span>ย้อนกลับ</span>
                               </button>
                               <button 
                                 onClick={saveGroupSetupDraft}
                                 className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-6 rounded-xl flex items-center gap-2 transition-all border border-slate-200"
                               >
                                 <Save size={18} />
                                 <span>บันทึกร่าง</span>
                               </button>
                             </div>
                             <button 
                               disabled={groupSetupData.commanders.length === 0}
                               onClick={() => setGroupSetupStep(3)}
                               className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                             >
                               <span>ถัดไป</span>
                               <ChevronRight size={18} />
                             </button>
                           </div>
                        </div>
                      )}

                      {groupSetupStep === 3 && (
                        <div className="space-y-6">
                           <h3 className="text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                             <Printer className="text-blue-600" size={20} />
                             <span>3. สร้างเอกสาร & อัปโหลดเพื่อส่งคำร้อง</span>
                           </h3>
                           
                           <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-start gap-3">
                             <Info className="text-amber-600 shrink-0 mt-0.5" size={16} />
                             <div className="text-xs text-amber-800 space-y-1">
                               <p className="font-bold text-sm">ขั้นตอนการยื่นคำร้อง</p>
                               <p>1. กดปุ่มด้านล่างเพื่อดาวน์โหลด <strong>"หนังสือนำส่ง", "สลช.1"</strong> และ <strong>"สลช.2"</strong></p>
                               <p>2. นำไปพิมพ์และให้ <strong>ผู้อำนวยการสถานศึกษา</strong> และ <strong>ผู้รับรอง</strong> ลงนามในเอกสาร</p>
                               <p>3. ให้ครูแต่ละท่านกรอกข้อมูลส่วนตัวเพิ่มเติมใน สลช.2 (ช่องว่างที่เว้นไว้) และลงนาม</p>
                               <p>4. สแกนเอกสารทั้งหมดที่ลงนามครบถ้วนแล้วเป็นไฟล์ PDF แฟ้มเดียว นำมาอัปโหลดด้านล่าง</p>
                             </div>
                           </div>

                           <div className="py-4 border-b border-slate-100 flex flex-col items-center justify-center gap-4">
                             <p className="text-sm font-bold text-slate-600 text-center">ระบบพร้อมสร้างเอกสารอัตโนมัติจากข้อมูลที่คุณกรอกแล้ว จำนวนรวม {1 + (groupSetupData.requestGroup ? 1 : 0) + groupSetupData.units.length + groupSetupData.commanders.length} ฉบับ</p>
                               <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full">
                                 <button 
                                   className="bg-slate-900 hover:bg-slate-800 text-yellow-400 font-extrabold px-8 py-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                   onClick={generateGroupSetupPDF}
                                   disabled={isGeneratingGroupPDF}
                                 >
                                   {isGeneratingGroupPDF ? <Loader2 className="animate-spin" size={20} /> : <Download size={20} />}
                                   <span>{isGeneratingGroupPDF ? 'กำลังสร้างเอกสาร PDF โปรดรอสักครู่...' : 'ดาวน์โหลดชุดเอกสาร สลช.1 และ สลช.2 (.pdf)'}</span>
                                 </button>
                                 <button 
                                   className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-8 py-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                   onClick={generateWordDocument}
                                   disabled={isGeneratingWord}
                                 >
                                   {isGeneratingWord ? <Loader2 className="animate-spin" size={20} /> : <FileType size={20} />}
                                   <span>{isGeneratingWord ? 'กำลังสร้างเอกสาร...' : 'ดาวน์โหลดหนังสือนำส่ง (.docx)'}</span>
                                 </button>
                               </div>
                             
                             {groupSetupData.commanders.length > 0 && (
                               <div className="w-full mt-4 bg-blue-50/50 border border-blue-100 rounded-xl p-4 max-w-2xl mx-auto">
                                 {(() => {
                                   const dynamicText = getDynamicBodyText();
                                   
                                   return (
                                      <div className="mb-4 text-[13px] text-slate-700 leading-relaxed p-4 bg-white rounded-lg border border-blue-200 shadow-sm text-center">
                                        {dynamicText}
                                      </div>
                                    );
                                 })()}
                                 <h4 className="text-sm font-bold text-blue-900 mb-3 text-center border-b border-blue-100 pb-2 flex items-center justify-center gap-2">
                                   <Users size={16} /> รายชื่อผู้บังคับบัญชาที่ขอแต่งตั้งทั้งหมด ({groupSetupData.commanders.length} ท่าน)
                                 </h4>
                                 <div className="flex flex-col gap-2 text-xs">
                                   {(() => {
                                     const sortedCommanders = [...groupSetupData.commanders].sort((a, b) => {
                                       const getRank = (cmd) => {
                                         const pos = cmd.positionLevel || '';
                                         if (pos === 'ผู้อำนวยการลูกเสือโรงเรียน') return 1;
                                         if (pos === 'รองผู้อำนวยการลูกเสือโรงเรียน') return 2;
                                         if (pos.includes('ผู้กำกับกลุ่ม') && !pos.includes('รอง')) return 3;
                                         if (pos.includes('รองผู้กำกับกลุ่ม')) return 4;
                                         if (pos.includes('ผู้กำกับกอง') && !pos.includes('รอง')) return 5;
                                         if (pos.includes('รองผู้กำกับกอง')) return 6;
                                         return 7;
                                       };
                                       return getRank(a) - getRank(b);
                                     });
                                     
                                     return sortedCommanders.map((cmd, i) => (
                                       <div key={i} className="flex flex-row items-center gap-2 px-3 py-3 bg-white rounded-lg border border-slate-200 shadow-sm hover:border-blue-300 transition-colors">
                                         <span className="font-bold text-slate-800 whitespace-nowrap leading-relaxed">{i + 1}. {cmd.name || 'ไม่ระบุชื่อ'}</span>
                                         <span className="text-xs text-blue-700 font-semibold truncate leading-relaxed">ตำแหน่ง {cmd.position || 'ไม่ระบุตำแหน่ง'}</span>
                                       </div>
                                     ));
                                   })()}
                                 </div>

                               </div>
                             )}
                           </div>

                           <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
                             <div className="space-y-3">
                               <label className="block text-[11px] font-bold text-slate-700">1. สลช.1 และ สลช.2 (รวมเป็น PDF ไฟล์เดียว)</label>
                               <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center hover:bg-slate-50 transition-colors h-40 flex flex-col justify-center">
                                 <input type="file" className="hidden" id="group-pdf-upload" accept=".pdf" onChange={(e) => {
                                   if (e.target.files && e.target.files[0]) {
                                     setGroupSetupData(prev => ({...prev, uploadedPdfName: e.target.files[0].name, uploadedPdfPreview: '/images/mock-pdf-preview.png'}));
                                   }
                                 }}/>
                                 {!groupSetupData.uploadedPdfPreview ? (
                                   <label htmlFor="group-pdf-upload" className="cursor-pointer flex flex-col items-center gap-2">
                                     <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center">
                                       <Upload size={20} />
                                     </div>
                                     <div>
                                       <p className="font-bold text-slate-800 text-[11px]">คลิกอัปโหลด PDF</p>
                                     </div>
                                   </label>
                                 ) : (
                                   <div className="flex flex-col items-center gap-2">
                                     <FileCheck size={28} className="text-emerald-500" />
                                     <div>
                                       <p className="font-bold text-slate-800 text-[10px] truncate max-w-[150px]" title={groupSetupData.uploadedPdfName}>{groupSetupData.uploadedPdfName}</p>
                                     </div>
                                     <button 
                                       onClick={() => setGroupSetupData(prev => ({...prev, uploadedPdfName: '', uploadedPdfPreview: null}))}
                                       className="text-[10px] text-rose-500 hover:text-rose-600 font-bold"
                                     >
                                       ลบไฟล์
                                     </button>
                                   </div>
                                 )}
                               </div>
                             </div>

                             <div className="space-y-3">
                               <label className="block text-[11px] font-bold text-slate-700">2. สำเนาบัตรประชาชน / บัตรข้าราชการ</label>
                               <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center hover:bg-slate-50 transition-colors h-40 flex flex-col justify-center">
                                 <input type="file" className="hidden" id="group-id-upload" accept=".pdf,image/*" onChange={(e) => {
                                   if (e.target.files && e.target.files[0]) {
                                     setGroupSetupData(prev => ({...prev, uploadedIdCardName: e.target.files[0].name, uploadedIdCardPreview: '/images/mock-pdf-preview.png'}));
                                   }
                                 }}/>
                                 {!groupSetupData.uploadedIdCardPreview ? (
                                   <label htmlFor="group-id-upload" className="cursor-pointer flex flex-col items-center gap-2">
                                     <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center">
                                       <Upload size={20} />
                                     </div>
                                     <div>
                                       <p className="font-bold text-slate-800 text-[11px]">คลิกอัปโหลดไฟล์</p>
                                     </div>
                                   </label>
                                 ) : (
                                   <div className="flex flex-col items-center gap-2">
                                     <FileCheck size={28} className="text-emerald-500" />
                                     <div>
                                       <p className="font-bold text-slate-800 text-[10px] truncate max-w-[150px]" title={groupSetupData.uploadedIdCardName}>{groupSetupData.uploadedIdCardName}</p>
                                     </div>
                                     <button 
                                       onClick={() => setGroupSetupData(prev => ({...prev, uploadedIdCardName: '', uploadedIdCardPreview: null}))}
                                       className="text-[10px] text-rose-500 hover:text-rose-600 font-bold"
                                     >
                                       ลบไฟล์
                                     </button>
                                   </div>
                                 )}
                               </div>
                             </div>

                             <div className="space-y-3">
                               <label className="block text-[11px] font-bold text-slate-700">3. สำเนาวุฒิทางลูกเสือ</label>
                               <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center hover:bg-slate-50 transition-colors h-40 flex flex-col justify-center">
                                 <input type="file" className="hidden" id="group-qual-upload" accept=".pdf,image/*" onChange={(e) => {
                                   if (e.target.files && e.target.files[0]) {
                                     setGroupSetupData(prev => ({...prev, uploadedQualificationName: e.target.files[0].name, uploadedQualificationPreview: '/images/mock-pdf-preview.png'}));
                                   }
                                 }}/>
                                 {!groupSetupData.uploadedQualificationPreview ? (
                                   <label htmlFor="group-qual-upload" className="cursor-pointer flex flex-col items-center gap-2">
                                     <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center">
                                       <Upload size={20} />
                                     </div>
                                     <div>
                                       <p className="font-bold text-slate-800 text-[11px]">คลิกอัปโหลดไฟล์</p>
                                     </div>
                                   </label>
                                 ) : (
                                   <div className="flex flex-col items-center gap-2">
                                     <FileCheck size={28} className="text-emerald-500" />
                                     <div>
                                       <p className="font-bold text-slate-800 text-[10px] truncate max-w-[150px]" title={groupSetupData.uploadedQualificationName}>{groupSetupData.uploadedQualificationName}</p>
                                     </div>
                                     <button 
                                       onClick={() => setGroupSetupData(prev => ({...prev, uploadedQualificationName: '', uploadedQualificationPreview: null}))}
                                       className="text-[10px] text-rose-500 hover:text-rose-600 font-bold"
                                     >
                                       ลบไฟล์
                                     </button>
                                   </div>
                                 )}
                               </div>
                             </div>
                           </div>
                           
                            <div className="flex justify-between pt-6 border-t border-slate-100">
                              <button 
                                onClick={() => setGroupSetupStep(2)}
                                className="text-slate-500 hover:text-slate-800 font-bold py-3 px-6 rounded-xl flex items-center gap-2 transition-colors"
                              >
                                <ArrowLeft size={18} />
                                <span>ย้อนกลับ</span>
                              </button>
                              <button 
                                disabled={!groupSetupData.uploadedPdfPreview || !groupSetupData.uploadedIdCardPreview || !groupSetupData.uploadedQualificationPreview}
                                onClick={() => {
                                  const newRequest = {
                                    id: 'greq_' + Date.now(),
                                    schoolId: user.schoolId,
                                    schoolName: user.schoolName,
                                    status: 'pending_sesao1',
                                    submittedAt: new Date().toISOString(),
                                    requestGroup: groupSetupData.requestGroup,
                                    groups: groupSetupData.groups,
                                    unitsRequest: groupSetupData.units,
                                    commanders: groupSetupData.commanders,
                                    fileUrl: groupSetupData.uploadedPdfName || null,
                                    idCardFileUrl: groupSetupData.uploadedIdCardName || null,
                                    qualificationFileUrl: groupSetupData.uploadedQualificationName || null,
                                  };
                                  const updatedRequests = [newRequest, ...groupRequests];
                                  setGroupRequests(updatedRequests);
                                  saveGroupRequests(updatedRequests);
                                  
                                  // Clear draft
                                  localStorage.removeItem(`scout_connect_group_setup_draft_${user.schoolId}`);
                                  
                                  alert("ยื่นคำร้องตั้งกลุ่ม/กองและแต่งตั้งผู้บังคับบัญชาสำเร็จ!");
                                  setActiveTab('dashboard');
                                }}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-8 rounded-xl flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-emerald-600/20"
                              >
                                <CheckCircle size={18} />
                                <span>ส่งคำร้องไปยังเขตพื้นที่</span>
                              </button>
                            </div>
                         </div>
                      )}
                    </div>
                  </div>

                  {/* HIDDEN TEMPLATES FOR PDF GENERATION */}

<style dangerouslySetInnerHTML={{__html: `
  .pdf-override-lh { line-height: 4.0 !important; }
  .pdf-override-border { padding-bottom: 8px !important; }
  .pdf-override-text { position: relative; bottom: 6px; padding-top: 8px; display: inline-block; }
`}} />

                  <div className="hidden">
                    {groupSetupData.requestGroup && Math.max(1, groupSetupData.groups?.length || 0) > 0 && Array.from({length: Math.max(1, groupSetupData.groups?.length || 0)}).map((_, i) => renderSLC1Form('group', groupSetupData.groups?.[i] || null, i))}
                    {groupSetupData.units?.length > 0 && groupSetupData.units.map((unit, i) => renderSLC1Form('troop', unit, i))}

                    {groupSetupData.commanders.map((cmd, idx) => (
                      <div key={idx} id={`group-setup-slc2-${idx}`} className="w-[210mm] min-h-[297mm] p-8 bg-white text-black font-serif relative box-border text-[9pt] leading-[1.2] whitespace-nowrap" style={{ fontFamily: '"TH Sarabun New", Sarabun, "Thai Sans Neue", sans-serif' }}>
                        <div className="absolute top-8 right-10 font-bold text-lg">สลช. ๒</div>
                        
                        <div className="flex flex-col items-center mb-1 mt-0">
                          <div className="mb-1" style={{ width: '2.5cm', height: '2.5cm' }}>
                             <img src="/logo/logo_black.png" alt="Scout Logo" className="w-full h-full object-contain" />
                          </div>
                          <h1 className="font-bold text-lg mb-1">ใบสมัครเป็นผู้บังคับบัญชาลูกเสือ</h1>
                        </div>

                        <div className="w-full">
                          <div className="flex justify-end space-x-2">
                            <span className="w-16">เขียนที่</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border w-64 text-center font-bold text-blue-900 overflow-visible"><span className="pdf-override-text">{toThaiNumeral(user.schoolName)}</span></span>
                          </div>
                          <div className="flex justify-end space-x-2 items-baseline mt-1 mb-1">
                            <span className="w-16">วันที่</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border w-16 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(new Date().getDate())}</span></span>
                            <span className="w-8">เดือน</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border w-24 text-center font-bold text-blue-900"><span className="pdf-override-text">{new Date().toLocaleDateString('th-TH', { month: 'long' })}</span></span>
                            <span className="w-8">พ.ศ.</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border w-20 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(new Date().getFullYear() + 543)}</span></span>
                          </div>

                          <div className="flex space-x-2 items-baseline mb-1 mt-2">
                            <span className="w-24">ยื่นคำร้องต่อ</span>
                            <div className="flex items-center space-x-2">
                              <div className={`w-4 h-4 border border-black flex items-center justify-center`} />
                              <span>เลขาธิการสำนักงานลูกเสือแห่งชาติ</span>
                            </div>
                            <div className="flex items-center space-x-2 ml-4">
                              <div className={`w-4 h-4 border border-black flex items-center justify-center bg-black text-white text-xs`}>✓</div>
                              <span>ผู้อำนวยการลูกเสือจังหวัด</span>
                            </div>
                          </div>

                          <div className="flex space-x-2 items-baseline mt-2 mb-1">
                            <span className="w-16 ml-16">ข้าพเจ้า</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900 overflow-visible"><span className="pdf-override-text">{toThaiNumeral(cmd.name)}</span></span>
                            <span className="w-32 text-right">เลขประจำตัวประชาชน</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border w-48 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(cmd.citizenId)}</span></span>
                          </div>

                          <div className="flex space-x-2 items-baseline mb-1">
                            <span className="w-12">อาชีพ</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">ครู</span></span>
                            <span className="w-16 text-right">ตำแหน่ง</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">ครู/ผู้สอน</span></span>
                          </div>

                          <div className="flex space-x-2 items-baseline mb-1">
                            <span className="w-16">สถานศึกษา</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900 overflow-visible"><span className="pdf-override-text">{toThaiNumeral(user.schoolName)}</span></span>
                            <span className="w-20 text-right">แขวง/ตำบล</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                          </div>

                          <div className="flex space-x-2 items-baseline mb-1">
                            <span className="w-20">เขต/อำเภอ</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"></span>
                            <span className="w-16 text-right">จังหวัด</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border w-32 text-center font-bold text-blue-900"><span className="pdf-override-text">กรุงเทพมหานคร</span></span>
                            <span className="w-24 text-right">อยู่บ้านเลขที่</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900 overflow-visible"><span className="pdf-override-text">{toThaiNumeral(cmd.address)}</span></span>
                            <span className="w-12 text-right">หมู่ที่</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border w-12 text-center"></span>
                          </div>

                          <div className="flex space-x-2 items-baseline mb-1">
                            <span className="w-12">ถนน</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                            <span className="w-20 text-right">แขวง/ตำบล</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                            <span className="w-20 text-right">เขต/อำเภอ</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                            <span className="w-16 text-right">จังหวัด</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">กรุงเทพมหานคร</span></span>
                          </div>

                          <div className="flex space-x-2 items-baseline mb-1">
                            <span className="w-20">รหัสไปรษณีย์</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"></span>
                            <span className="w-16 text-right">โทรศัพท์</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(cmd.phone)}</span></span>
                            <span className="w-24 text-right">วันเดือนปีเกิด</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(cmd.birthDate)}</span></span>
                            <span className="w-12 text-right">อายุ</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border w-12 text-center font-bold text-blue-900"></span>
                            <span>ปี</span>
                          </div>

                          <div className="flex space-x-2 items-baseline mb-2">
                            <span className="w-32">ข้าพเจ้ามีวุฒิทางลูกเสือ</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(cmd.scoutQualifications)}</span></span>
                            <span className="w-16 text-right">ประเภท</span>
                            <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"></span>
                          </div>

                          <div className="ml-8 mt-2">
                            <span>ข้าพเจ้าขอสมัครเป็นผู้บังคับบัญชาลูกเสือในตำแหน่ง</span>
                            
                            <div className="ml-8 mt-1 space-y-1">
                              <div className="flex items-center space-x-4">
                                <div className="flex items-center space-x-2">
                                  <div className="w-4 h-4 border border-black flex items-center justify-center"></div>
                                  <span>ผู้อำนวยการลูกเสือโรงเรียน</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <div className="w-4 h-4 border border-black flex items-center justify-center"></div>
                                  <span>รองผู้อำนวยการลูกเสือโรงเรียน</span>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <span>สังกัด กองลูกเสือโรงเรียน</span>
                                <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(user.schoolName)}</span></span>
                              </div>

                              <div className="flex items-center space-x-4 pt-1">
                                <div className="flex items-center space-x-2">
                                  <div className="w-4 h-4 border border-black flex items-center justify-center"></div>
                                  <span>ผู้กำกับกลุ่มลูกเสือ</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <div className="w-4 h-4 border border-black flex items-center justify-center"></div>
                                  <span>รองผู้กำกับกลุ่มลูกเสือ กลุ่มที่</span>
                                  <span className="border-b border-dotted border-black leading-none pdf-override-border w-24"></span>
                                  <span>เหล่า</span>
                                  <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1"></span>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <span>สังกัด กลุ่มลูกเสือ</span>
                                <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                              </div>

                              <div className="flex items-center space-x-4 pt-1">
                                <div className="flex items-center space-x-2">
                                  <div className={`w-4 h-4 border border-black flex items-center justify-center ${cmd.position.includes('ผู้กำกับกอง') && !cmd.position.includes('รอง') ? 'bg-black text-white text-xs' : ''}`}>{cmd.position.includes('ผู้กำกับกอง') && !cmd.position.includes('รอง') ? '✓' : ''}</div>
                                  <span>ผู้กำกับกองลูกเสือ</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <div className={`w-4 h-4 border border-black flex items-center justify-center ${cmd.position.includes('รองผู้กำกับกอง') ? 'bg-black text-white text-xs' : ''}`}>{cmd.position.includes('รองผู้กำกับกอง') ? '✓' : ''}</div>
                                  <span>รองผู้กำกับกองลูกเสือ ประเภท</span>
                                  <span className="border-b border-dotted border-black leading-none pdf-override-border w-32 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(groupSetupData.units[0]?.type || '')}</span></span>
                                  <span>กองที่</span>
                                  <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(groupSetupData.units[0]?.unitNumber || '')}</span></span>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <span>กลุ่มที่</span>
                                <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                                <span>เหล่า</span>
                                <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(groupSetupData.units[0]?.branch || 'เสนา')}</span></span>
                                <span>สังกัด กองลูกเสือ</span>
                                <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(user.schoolName)}</span></span>
                              </div>
                            </div>
                          </div>

                          <div className="mt-2 ml-8 text-[9pt] whitespace-normal">
                            <p>ข้าพเจ้าขอรับรองว่า เป็นผู้มีคุณสมบัติตามข้อบังคับคณะกรรมการบริหารลูกเสือแห่งชาติ และข้าพเจ้ายอมประพฤติตนตามข้อบังคับ วินัย และแบบธรรมเนียมของลูกเสือทุกประการ</p>
                          </div>
                          <div className="ml-8 mt-1">
                            <span>จึงเรียนมาเพื่อโปรดพิจารณา</span>
                          </div>
                          
                          <div className="flex flex-col items-end mt-2 mb-2">
                            <div className="flex space-x-2 items-baseline mb-1">
                              <span>ลงชื่อ</span>
                              <span className="border-b border-dotted border-black leading-none pdf-override-border w-48 text-center"></span>
                              <span>ผู้ยื่นใบสมัคร</span>
                            </div>
                            <div className="flex space-x-2 items-baseline w-64 justify-center">
                              <span>(</span>
                              <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center font-bold text-blue-900"><span className="pdf-override-text">{toThaiNumeral(cmd.name)}</span></span>
                              <span>)</span>
                            </div>
                          </div>

                          {/* คำรับรอง */}
                          <div className="flex flex-col items-center">
                            <div className="font-bold mb-1">คำรับรอง</div>
                            <div className="w-full flex space-x-2 items-baseline mb-1">
                              <span className="w-16">ข้าพเจ้า</span>
                              <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                              <span className="w-32 text-right">ตำแหน่งทางลูกเสือ</span>
                              <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                            </div>
                            <div className="w-full flex space-x-2 items-baseline mb-1">
                              <span className="w-12">สังกัด</span>
                              <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                              <span className="w-24 text-right">อยู่บ้านเลขที่</span>
                              <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                              <span className="w-12 text-right">หมู่ที่</span>
                              <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                              <span className="w-12 text-right">ถนน</span>
                              <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                            </div>
                            <div className="w-full flex space-x-2 items-baseline mb-1">
                              <span className="w-12">ตำบล</span>
                              <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                              <span className="w-16 text-right">อำเภอ</span>
                              <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                              <span className="w-16 text-right">จังหวัด</span>
                              <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"><span className="pdf-override-text">กรุงเทพมหานคร</span></span>
                              <span className="w-20 text-right">โทรศัพท์</span>
                              <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                            </div>
                            <div className="w-full flex mb-1">
                              <span>ขอรับรองว่า ข้อความที่ผู้สมัครกล่าวมาข้างต้นเป็นความจริงทุกประการ</span>
                            </div>
                            <div className="flex flex-col items-end w-full">
                              <div className="flex space-x-2 items-baseline mb-1">
                                <span>ลงชื่อ</span>
                                <span className="border-b border-dotted border-black leading-none pdf-override-border w-48 text-center"></span>
                              </div>
                              <div className="flex space-x-2 items-baseline w-64 justify-center pr-12">
                                <span>(</span>
                                <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                                <span>)</span>
                              </div>
                              <div className="flex space-x-2 items-baseline mt-1">
                                <span>ตำแหน่ง</span>
                                <span className="border-b border-dotted border-black leading-none pdf-override-border w-64 text-center"><span className="pdf-override-text">ผู้อำนวยการลูกเสือโรงเรียน / ผู้กำกับกองลูกเสือนอกโรงเรียน</span></span>
                              </div>
                            </div>
                          </div>

                          {/* Approval Boxes */}
                          <div className="flex justify-between mt-2">
                            <div className="border border-black p-2 w-[45%] relative">
                              <div className="text-center mb-2">ความเห็นของเจ้าหน้าที่</div>
                              <div className="border-b border-dotted border-black leading-none pdf-override-border w-full mb-2"></div>
                              <div className="flex space-x-2">
                                <span>ลงชื่อ</span>
                                <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                              </div>
                              <div className="flex space-x-2 items-baseline mt-1 px-8">
                                <span>(</span>
                                <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                                <span>)</span>
                              </div>
                            </div>
                            
                            <div className="border border-black p-2 w-[50%] relative">
                              <div className="text-center mb-1">ความเห็นของผู้อำนวยการส่วน/ผู้อำนวยการกลุ่ม</div>
                              <div className="flex justify-center space-x-4 mb-5">
                                <div className="flex items-center space-x-2">
                                  <div className="w-4 h-4 border border-black"></div>
                                  <span>เห็นควรตามคำร้องขอ</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <div className="w-4 h-4 border border-black"></div>
                                  <span>ไม่เห็นควร</span>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <span>ลงชื่อ</span>
                                <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                              </div>
                              <div className="flex space-x-2 items-baseline mt-1 px-8">
                                <span>(</span>
                                <span className="border-b border-dotted border-black leading-none pdf-override-border flex-1 text-center"></span>
                                <span>)</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="text-[14px] mt-1">
                            หมายเหตุ แนบหลักฐาน ๑. สำเนาบัตรประจำตัวประชาชน หรือบัตรประจำตัวเจ้าหน้าที่ของรัฐ ๒. สำเนาวุฒิทางลูกเสือ
                          </div>

                        </div>
                      </div>
                    ))}
                  </div>
                  
                </div>
              )}

              {/* VIEW: SCHOOL USER DASHBOARD */}
              {activeTab === 'dashboard' && ['school', 'admin'].includes(user?.role) && (
                <div className="space-y-8">
                  {/* Banner */}
                  <div className="bg-gradient-to-r from-slate-950 to-slate-850 text-white rounded-2xl p-6 md:p-8 shadow-lg border border-slate-800/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
                    <div className="absolute right-0 top-0 text-slate-800/10 translate-x-12 -translate-y-12">
                      <Building size={200} />
                    </div>
                    <div className="space-y-2 relative z-10">
                      <div className="inline-flex items-center gap-2 bg-yellow-400/10 text-yellow-400 px-3 py-1 rounded-full text-xs font-bold border border-yellow-400/20">
                        <Building size={12} />
                        <span>{user.schoolName}</span>
                      </div>
                      <h2 className="text-2xl font-black md:text-3xl text-yellow-400">ระบบติดตามการนำส่งเอกสารคำขอ</h2>
                      <p className="text-sm text-slate-400 max-w-xl">
                        ติดตามสถานะคำร้องขอตั้งกองลูกเสือ (สลช.1) ขอจัดเข้าค่าย (ศบ.4) และส่งเงินรายปี (สลช.11) ด้วยสถานะ Timeline ก้าวหน้าแบบเข้าใจง่าย
                      </p>
                    </div>
                    <button
                      disabled={!schoolProfileInputs.directorName || !schoolProfileInputs.address}
                      onClick={() => { setActiveTab('wizard'); setNewRequestType('troop_setup'); setWizardStep(1); }}
                      className="bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-extrabold px-5 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2 shrink-0 cursor-pointer relative z-10 text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
                    >
                      <PlusCircle size={18} />
                      <span>ยื่นคำร้องใบขออนุมัติ</span>
                    </button>
                  </div>
                  {/* PR News Section */}
                  <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm flex flex-col md:flex-row gap-6 items-start">
                    <div className="md:w-1/3 shrink-0 rounded-xl overflow-hidden border border-slate-100 bg-slate-50 flex items-center justify-center h-48 md:h-auto">
                      <img 
                        src="/images/pr/การแต่งกายชุดลูกเสือ.jpg" 
                        alt="ประชาสัมพันธ์ การแต่งกายชุดลูกเสือ" 
                        className="w-full h-full object-cover md:object-contain object-top max-h-64 hover:scale-105 transition-transform duration-500" 
                      />
                    </div>
                    <div className="space-y-3 flex-1 py-2">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold bg-blue-50 text-blue-600 border border-blue-200 uppercase tracking-wider">
                        <Bell size={12} />
                        <span>ข่าวประชาสัมพันธ์ล่าสุด</span>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900">ประกาศ: แนวทางการแต่งกายชุดลูกเสือที่ถูกต้อง</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        ขอเชิญชวนผู้บังคับบัญชาลูกเสือ บุคลากรทางการลูกเสือ และลูกเสือทุกประเภท ศึกษารายละเอียดและแนวทางการแต่งกายชุดลูกเสือ (เครื่องแบบ, อินทรธนู, หมวก, เข็มขัด) ให้ถูกต้องตามระเบียบข้อบังคับ เพื่อให้การแต่งกายเป็นไปอย่างเรียบร้อยและเป็นมาตรฐานเดียวกันทั่วประเทศ
                      </p>
                      <button className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 pt-2 transition-colors">
                        <span>ดูรูปภาพขนาดเต็ม</span>
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Document Submission Status Timeline List */}
                  <div className="space-y-6">
                    <h3 className="font-extrabold text-xl text-slate-900 flex items-center gap-2">
                      <FileCheck className="text-yellow-500" size={20} />
                      <span>ติดตามคำร้องการนำส่งของหน่วยงาน/บุคคล</span>
                    </h3>

                    {filteredSubmissions.length > 0 ? (
                      <div className="grid grid-cols-1 gap-6">
                        {filteredSubmissions.map((doc) => {
                          const steps = [
                            { label: 'ร่างคำขอ', status: 'draft' },
                            { label: 'ยื่นคำขอแล้ว', status: 'submitted' },
                            { label: 'อยู่ระหว่างตรวจสอบ', status: 'reviewing' },
                            { label: 'อนุมัติแล้ว', status: 'approved' }
                          ];
                          
                          let activeIndex = 1;
                          if (doc.status === 'reviewing') activeIndex = 2;
                          if (doc.status === 'approved') activeIndex = 3;
                          if (doc.status === 'rejected') activeIndex = 2;

                          return (
                            <div key={doc.id} className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-all space-y-6">
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-100">
                                <div>
                                  <span className="text-[10px] font-extrabold uppercase bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                                    รหัสติดตาม: {doc.trackingNo}
                                  </span>
                                  <h4 className="text-lg font-bold text-slate-900 mt-1">{doc.typeName}</h4>
                                  <p className="text-xs text-slate-400 mt-0.5">แนบไฟล์: {doc.fileName} • ปีการศึกษา {doc.fiscalYear}</p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  {doc.status === 'approved' && (
                                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                      <CheckCircle2 size={12} />
                                      <span>อนุมัติเอกสารแล้ว</span>
                                    </span>
                                  )}
                                  {doc.status === 'submitted' && (
                                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold bg-blue-50 text-blue-700 border border-blue-200">
                                      <Clock size={12} />
                                      <span>ยื่นคำขอเข้ามาแล้ว</span>
                                    </span>
                                  )}
                                  {doc.status === 'reviewing' && (
                                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold bg-amber-50 text-amber-700 border border-amber-200">
                                      <Clock size={12} />
                                      <span>เจ้าหน้าที่อยู่ระหว่างตรวจ</span>
                                    </span>
                                  )}
                                  {doc.status === 'rejected' && (
                                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold bg-rose-50 text-rose-700 border border-rose-200">
                                      <AlertTriangle size={12} />
                                      <span>ส่งกลับเพื่อแก้ไข</span>
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="py-2">
                                <div className="relative flex justify-between items-center w-full max-w-3xl mx-auto select-none">
                                  <div className="absolute left-0 right-0 h-1 bg-slate-100 top-3 z-0 rounded-full"></div>
                                  <div 
                                    className="absolute left-0 h-1 bg-yellow-400 top-3 z-0 rounded-full transition-all duration-500"
                                    style={{ width: `${(activeIndex / (steps.length - 1)) * 100}%` }}
                                  ></div>

                                  {steps.map((st, sIdx) => {
                                    const isDone = sIdx <= activeIndex;
                                    const isCurrent = sIdx === activeIndex;
                                    const isRejected = doc.status === 'rejected' && sIdx === 2;

                                    return (
                                      <div key={st.label} className="relative z-10 flex flex-col items-center">
                                        <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${
                                          isRejected 
                                            ? 'bg-rose-500 border-rose-500 text-white'
                                            : isCurrent
                                              ? 'bg-white border-yellow-400 text-yellow-500 font-extrabold ring-4 ring-yellow-400/15'
                                              : isDone
                                                ? 'bg-yellow-400 border-yellow-400 text-slate-950 font-bold'
                                                : 'bg-white border-slate-200 text-slate-400'
                                        }`}>
                                          {isRejected ? (
                                            <X size={12} />
                                          ) : isDone && sIdx < activeIndex ? (
                                            <Check size={12} />
                                          ) : (
                                            <span className="text-[10px]">{sIdx + 1}</span>
                                          )}
                                        </div>
                                        <span className={`text-[10px] font-bold mt-2 ${
                                          isRejected
                                            ? 'text-rose-600 font-extrabold'
                                            : isCurrent
                                              ? 'text-slate-900 font-extrabold'
                                              : isDone
                                                ? 'text-slate-700'
                                                : 'text-slate-400'
                                        }`}>
                                          {st.label}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {doc.status === 'rejected' && doc.adminComment && (
                                <div className="bg-rose-50 border border-rose-100 p-4 rounded-xl flex items-start gap-2.5">
                                  <AlertTriangle className="text-rose-600 shrink-0 mt-0.5" size={16} />
                                  <div>
                                    <h5 className="text-xs font-extrabold text-rose-800">เหตุผลส่งกลับแก้ไขจากเขตพื้นที่การศึกษา</h5>
                                    <p className="text-xs text-rose-700 mt-1">{doc.adminComment}</p>
                                  </div>
                                </div>
                              )}

                              <div className="flex justify-between items-center pt-2">
                                <p className="text-xs font-semibold text-slate-400">
                                  วันที่ยื่นเรื่อง: {new Date(doc.submittedAt).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}
                                </p>
                                <div className="flex gap-2">
                                  {doc.type === 'fee_report' && doc.status === 'approved' && (
                                    <button
                                      onClick={() => downloadFormPDF(doc)}
                                      disabled={isGeneratingPDF}
                                      className="py-1.5 px-3.5 bg-slate-100 hover:bg-yellow-400 hover:text-slate-950 text-slate-700 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                    >
                                      <Printer size={12} />
                                      <span>พิมพ์ สลช.11.1</span>
                                    </button>
                                  )}
                                  <button
                                    onClick={() => setReviewItem(doc)}
                                    className="py-1.5 px-3 border border-slate-200 hover:border-slate-800 bg-white text-slate-700 hover:text-slate-900 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Eye size={12} />
                                    <span>ตรวจสอบเอกสารแนบ</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="bg-white rounded-2xl border border-slate-200/60 p-12 text-center text-slate-400">
                        ไม่มีประวัติการยื่นคำขอในระบบของหน่วยงาน/บุคคล
                      </div>
                    )}
                  </div>
                </div>
              )}


              {/* VIEW: E-DOCUMENT WIZARD SUBMISSION FORM */}
              {['wizard', 'fee_report'].includes(activeTab) && ['school', 'admin'].includes(user?.role) && (
                <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                  <div className="bg-slate-950 border-b border-slate-900 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <h3 className="font-extrabold text-white text-lg flex items-center gap-2">
                        {activeTab === 'fee_report' ? <Wallet className="text-yellow-400" size={18} /> : <PlusCircle className="text-yellow-400" size={18} />}
                        <span>{activeTab === 'fee_report' ? 'นำส่งเงินค่าบำรุงประจำปี (สลช.11)' : 'แบบยื่นคำร้อง E-Document กิจการลูกเสือ'}</span>
                      </h3>
                      {wizardStep === 1 && activeTab === 'wizard' && (
                        <div className="flex gap-4 mt-2">
                          <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 font-semibold cursor-pointer">
                            <input
                              type="radio"
                              name="docTypeSelect"
                              checked={newRequestType === 'troop_setup'}
                              onChange={() => { setNewRequestType('troop_setup'); setWizardStep(1); }}
                              className="accent-yellow-400"
                            />
                            <span>ขอตั้งกองลูกเสือ (สลช.1)</span>
                          </label>
                          <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 font-semibold cursor-pointer">
                            <input
                              type="radio"
                              name="docTypeSelect"
                              checked={newRequestType === 'leader_appointment'}
                              onChange={() => { setNewRequestType('leader_appointment'); setWizardStep(1); }}
                              className="accent-yellow-400"
                            />
                            <span>ขอแต่งตั้งผู้บังคับบัญชาลูกเสือ (สลช.2)</span>
                          </label>
                          <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 font-semibold cursor-pointer">
                            <input
                              type="radio"
                              name="docTypeSelect"
                              checked={newRequestType === 'camp_permission'}
                              onChange={() => { setNewRequestType('camp_permission'); setWizardStep(1); }}
                              className="accent-yellow-400"
                            />
                            <span>ขออนุญาตไปเดินทางไกลและอยู่ค่ายพักแรม</span>
                          </label>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-xs font-bold select-none text-slate-400">
                      <div className={`flex items-center gap-1.5 ${wizardStep >= 1 ? 'text-yellow-400' : ''}`}>
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center font-bold text-[10px] ${
                          wizardStep > 1 ? 'bg-yellow-400 border-yellow-400 text-slate-950' : 'border-yellow-400'
                        }`}>
                          {wizardStep > 1 ? <Check size={10} /> : '1'}
                        </div>
                        <span>ข้อมูลโรงเรียน/หน่วยงาน</span>
                      </div>
                      <span>|</span>
                      <div className={`flex items-center gap-1.5 ${wizardStep >= 2 ? 'text-yellow-400' : ''}`}>
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center font-bold text-[10px] ${
                          wizardStep > 2 ? 'bg-yellow-400 border-yellow-400 text-slate-950' : 'border-slate-400'
                        }`}>
                          {wizardStep > 2 ? <Check size={10} /> : '2'}
                        </div>
                        <span>{newRequestType === 'fee_report' ? 'ระบุยอดลูกเสือ' : newRequestType === 'camp_permission' ? 'แนบเอกสาร & ตรวจสอบความปลอดภัย' : 'อัปโหลด PDF'}</span>
                      </div>
                      {newRequestType === 'fee_report' && (
                        <>
                          <span>|</span>
                          <div className={`flex items-center gap-1.5 ${wizardStep >= 3 ? 'text-yellow-400' : ''}`}>
                            <div className="w-5 h-5 rounded-full border border-slate-500 flex items-center justify-center font-bold text-[10px]">
                              3
                            </div>
                            <span>ชำระเงิน</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="p-6 md:p-8 flex flex-col lg:flex-row gap-8">
                    <div className="flex-1 space-y-6">
                      
                      {/* Step 1: School Contact Info */}
                      {wizardStep === 1 && (
                        <div className="space-y-4">
                          <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2 text-md">ข้อมูลผู้ลงชื่อรายงานและรายละเอียดคำร้อง</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-slate-600 mb-1">โรงเรียน / หน่วยงานต้นสังกัด</label>
                              <input
                                type="text"
                                value={user.schoolName}
                                disabled
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-400 text-sm focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-slate-600 mb-1">ปีงบประมาณ / ปีการศึกษา</label>
                              <select
                                value={docInputs.fiscalYear}
                                onChange={(e) => setDocInputs(prev => ({ ...prev, fiscalYear: Number(e.target.value) }))}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                              >
                                <option value="2568">2568</option>
                                <option value="2569">2569</option>
                                <option value="2570">2570</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-slate-600 mb-1">ชื่อผู้อำนวยการโรงเรียน/หัวหน้าหน่วยงาน (ผู้ลงนาม)</label>
                              <input
                                type="text"
                                value={docInputs.directorName}
                                onChange={(e) => setDocInputs(prev => ({ ...prev, directorName: e.target.value }))}
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-slate-600 mb-1">ชื่อผู้ยื่นคำร้อง/ผู้ประสานงาน</label>
                              <input
                                type="text"
                                value={docInputs.senderName}
                                onChange={(e) => setDocInputs(prev => ({ ...prev, senderName: e.target.value }))}
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                required
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-slate-600 mb-1">เบอร์มือถือผู้จัดส่ง/ผู้ประสานงาน</label>
                              <input
                                type="text"
                                value={docInputs.senderPhone}
                                onChange={(e) => setDocInputs(prev => ({ ...prev, senderPhone: e.target.value }))}
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-slate-600 mb-1">อีเมลติดต่อประสานงาน</label>
                              <input
                                type="email"
                                value={docInputs.senderEmail}
                                onChange={(e) => setDocInputs(prev => ({ ...prev, senderEmail: e.target.value }))}
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                required
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                            <div>
                              <label className="block text-sm font-semibold text-slate-600 mb-1">ชื่อกองลูกเสือ</label>
                              <input
                                type="text"
                                value={docInputs.troopName}
                                onChange={(e) => setDocInputs(prev => ({ ...prev, troopName: e.target.value }))}
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-slate-600 mb-1">ที่อยู่ (กองลูกเสือ)</label>
                              <input
                                type="text"
                                value={docInputs.troopAddress}
                                onChange={(e) => setDocInputs(prev => ({ ...prev, troopAddress: e.target.value }))}
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                required
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-slate-600 mb-1">โทรศัพท์ (กอง/โรงเรียน)</label>
                              <input
                                type="text"
                                value={docInputs.troopPhone}
                                onChange={(e) => setDocInputs(prev => ({ ...prev, troopPhone: e.target.value }))}
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-slate-600 mb-1">โทรสาร</label>
                              <input
                                type="text"
                                value={docInputs.troopFax}
                                onChange={(e) => setDocInputs(prev => ({ ...prev, troopFax: e.target.value }))}
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-slate-600 mb-1">E-Mail (กอง/โรงเรียน)</label>
                              <input
                                type="email"
                                value={docInputs.troopEmail}
                                onChange={(e) => setDocInputs(prev => ({ ...prev, troopEmail: e.target.value }))}
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-slate-600 mb-1">ชื่อผู้รับผิดชอบการนำส่งเงิน/ดำเนินการ</label>
                              <input
                                type="text"
                                value={docInputs.responsibleName}
                                onChange={(e) => setDocInputs(prev => ({ ...prev, responsibleName: e.target.value }))}
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-slate-600 mb-1">ตำแหน่ง</label>
                              <input
                                type="text"
                                value={docInputs.responsiblePosition}
                                onChange={(e) => setDocInputs(prev => ({ ...prev, responsiblePosition: e.target.value }))}
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                required
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-slate-600 mb-1">โทรศัพท์ (ผู้รับผิดชอบ)</label>
                              <input
                                type="text"
                                value={docInputs.responsiblePhone}
                                onChange={(e) => setDocInputs(prev => ({ ...prev, responsiblePhone: e.target.value }))}
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-slate-600 mb-1">E-Mail (ผู้รับผิดชอบ)</label>
                              <input
                                type="email"
                                value={docInputs.responsibleEmail}
                                onChange={(e) => setDocInputs(prev => ({ ...prev, responsibleEmail: e.target.value }))}
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                required
                              />
                            </div>
                          </div>


                          <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-1">รายละเอียดคำชี้แจงเพิ่มเติม</label>
                            <textarea
                              rows="3"
                              value={docInputs.description}
                              onChange={(e) => setDocInputs(prev => ({ ...prev, description: e.target.value }))}
                              placeholder="ระบุข้อความรายละเอียดเพิ่มเติมส่งเข้าเขตพื้นที่การศึกษา สพม.กท 1..."
                              className="w-full border border-slate-200 rounded-xl p-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                        </div>
                      )}

                      {/* Step 2: Specific Inputs */}
                      {wizardStep === 2 && (
                        <div>
                          {newRequestType === 'fee_report' ? (
                            <div className="space-y-6">
                              <div>
                                <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2 text-md">1. ลูกเสือ / เนตรนารี (ค่าบำรุง 5 บาท/คน)</h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                                  <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">ลูกเสือสำรอง / เนตรนารี (ป.1 - ป.3)</label>
                                    <input
                                      type="number"
                                      min="0"
                                      value={docInputs.scoutSamrong}
                                      onChange={(e) => setDocInputs(prev => ({ ...prev, scoutSamrong: Math.max(0, parseInt(e.target.value) || 0) }))}
                                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">ลูกเสือสามัญ / เนตรนารี (ป.4 - ป.6)</label>
                                    <input
                                      type="number"
                                      min="0"
                                      value={docInputs.scoutSamarn}
                                      onChange={(e) => setDocInputs(prev => ({ ...prev, scoutSamarn: Math.max(0, parseInt(e.target.value) || 0) }))}
                                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">ลูกเสือสามัญรุ่นใหญ่ (ม.1 - ม.3)</label>
                                    <input
                                      type="number"
                                      min="0"
                                      value={docInputs.scoutSamarnRunYai}
                                      onChange={(e) => setDocInputs(prev => ({ ...prev, scoutSamarnRunYai: Math.max(0, parseInt(e.target.value) || 0) }))}
                                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">ลูกเสือวิสามัญ (ม.4 - ม.6)</label>
                                    <input
                                      type="number"
                                      min="0"
                                      value={docInputs.scoutWisamarn}
                                      onChange={(e) => setDocInputs(prev => ({ ...prev, scoutWisamarn: Math.max(0, parseInt(e.target.value) || 0) }))}
                                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                  </div>
                                </div>
                              </div>

                              <div>
                                <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2 text-md">2. ผู้บังคับบัญชา / บุคลากรนำส่ง สพม.</h4>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                                  <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">ผบ. รายปี (30 บาท)</label>
                                    <input
                                      type="number"
                                      min="0"
                                      value={docInputs.leadersAnnual}
                                      onChange={(e) => setDocInputs(prev => ({ ...prev, leadersAnnual: Math.max(0, parseInt(e.target.value) || 0) }))}
                                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">ผบ. ตลอดชีพ (300 บาท)</label>
                                    <input
                                      type="number"
                                      min="0"
                                      value={docInputs.leadersLifetime}
                                      onChange={(e) => setDocInputs(prev => ({ ...prev, leadersLifetime: Math.max(0, parseInt(e.target.value) || 0) }))}
                                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">เจ้าหน้าที่ ตลอดชีพ (300 บาท)</label>
                                    <input
                                      type="number"
                                      min="0"
                                      value={docInputs.officialsLifetime}
                                      onChange={(e) => setDocInputs(prev => ({ ...prev, officialsLifetime: Math.max(0, parseInt(e.target.value) || 0) }))}
                                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* Scout Personnel List Input */}
                              <div className="pt-6 border-t border-slate-100">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
                                  <h4 className="font-bold text-slate-900 text-md">ตารางรายชื่อบุคลากรทางการลูกเสือ</h4>
                                  <div className="flex flex-wrap gap-2">
                                    <button onClick={downloadPersonnelExcelTemplate} className="text-xs bg-emerald-100 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 hover:bg-emerald-200 transition-colors">
                                      <Download size={14} /> โหลดไฟล์ตัวอย่าง (Excel)
                                    </button>
                                    <label className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 hover:bg-emerald-700 transition-colors cursor-pointer">
                                      <Upload size={14} /> อัปโหลดไฟล์ (Excel)
                                      <input type="file" accept=".xlsx, .xls" className="hidden" onChange={handleUploadPersonnelExcel} />
                                    </label>
                                    <button onClick={() => setScoutPersonnelList([...scoutPersonnelList, { id: Date.now(), name: '', idCard: '', type: 'รายปี', amount: 30, note: '' }])} className="text-xs bg-slate-900 text-white px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 hover:bg-slate-800 transition-colors">
                                      <Plus size={14} /> เพิ่มรายชื่อ
                                    </button>
                                  </div>
                                </div>
                                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                                  <table className="w-full text-left border-collapse min-w-[700px]">
                                    <thead>
                                      <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                                        <th className="p-3 font-bold w-12 text-center">ลำดับ</th>
                                        <th className="p-3 font-bold">ชื่อ-สกุล</th>
                                        <th className="p-3 font-bold w-48">เลขประจำตัวประชาชน</th>
                                        <th className="p-3 font-bold w-32">ประเภท</th>
                                        <th className="p-3 font-bold w-24 text-center">จำนวนเงิน</th>
                                        <th className="p-3 font-bold w-32">หมายเหตุ</th>
                                        <th className="p-3 font-bold w-12"></th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {scoutPersonnelList.map((person, index) => (
                                        <tr key={person.id} className="border-b border-slate-100 text-sm">
                                          <td className="p-2 text-center font-bold text-slate-400">{index + 1}</td>
                                          <td className="p-2"><input type="text" value={person.name} onChange={(e) => { const newList = [...scoutPersonnelList]; newList[index].name = e.target.value; setScoutPersonnelList(newList); }} className="w-full border border-slate-200 rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-amber-500 outline-none" placeholder="ชื่อ-สกุล"/></td>
                                          <td className="p-2"><input type="text" value={person.idCard} onChange={(e) => { const newList = [...scoutPersonnelList]; newList[index].idCard = e.target.value; setScoutPersonnelList(newList); }} className="w-full border border-slate-200 rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-amber-500 outline-none" placeholder="เลข 13 หลัก"/></td>
                                          <td className="p-2">
                                            <select value={person.type} onChange={(e) => { 
                                              const newList = [...scoutPersonnelList]; 
                                              newList[index].type = e.target.value; 
                                              newList[index].amount = e.target.value === 'ตลอดชีพ' ? 300 : 30;
                                              setScoutPersonnelList(newList); 
                                            }} className="w-full border border-slate-200 rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-amber-500 outline-none">
                                              <option value="รายปี">รายปี (30)</option>
                                              <option value="ตลอดชีพ">ตลอดชีพ (300)</option>
                                            </select>
                                          </td>
                                          <td className="p-2"><input type="number" value={person.amount} disabled className="w-full bg-slate-50 border border-slate-200 rounded-md px-2 py-1.5 text-xs text-center font-bold text-slate-500" /></td>
                                          <td className="p-2"><input type="text" value={person.note} onChange={(e) => { const newList = [...scoutPersonnelList]; newList[index].note = e.target.value; setScoutPersonnelList(newList); }} className="w-full border border-slate-200 rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-amber-500 outline-none"/></td>
                                          <td className="p-2 text-center">
                                            <button onClick={() => setScoutPersonnelList(scoutPersonnelList.filter((_, i) => i !== index))} className="text-rose-400 hover:text-rose-600 p-1"><Trash2 size={14}/></button>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>

                              {/* Scouts List Input */}
                              <div className="pt-6 border-t border-slate-100">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
                                  <h4 className="font-bold text-slate-900 text-md">ตารางรายชื่อลูกเสือ</h4>
                                  <div className="flex flex-wrap gap-2">
                                    <button onClick={downloadScoutExcelTemplate} className="text-xs bg-emerald-100 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 hover:bg-emerald-200 transition-colors">
                                      <Download size={14} /> โหลดไฟล์ตัวอย่าง (Excel)
                                    </button>
                                    <label className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 hover:bg-emerald-700 transition-colors cursor-pointer">
                                      <Upload size={14} /> อัปโหลดไฟล์ (Excel)
                                      <input type="file" accept=".xlsx, .xls" className="hidden" onChange={handleUploadScoutExcel} />
                                    </label>
                                    <button onClick={() => setScoutsList([...scoutsList, { id: Date.now(), name: '', idCard: '', amount: 5, note: '' }])} className="text-xs bg-slate-900 text-white px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 hover:bg-slate-800 transition-colors">
                                      <Plus size={14} /> เพิ่มรายชื่อ
                                    </button>
                                  </div>
                                </div>
                                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                                  <table className="w-full text-left border-collapse min-w-[700px]">
                                    <thead>
                                      <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                                        <th className="p-3 font-bold w-12 text-center">ลำดับ</th>
                                        <th className="p-3 font-bold">ชื่อ-สกุล</th>
                                        <th className="p-3 font-bold w-48">เลขประจำตัวประชาชน</th>
                                        <th className="p-3 font-bold w-24 text-center">จำนวนเงิน</th>
                                        <th className="p-3 font-bold w-32">หมายเหตุ</th>
                                        <th className="p-3 font-bold w-12"></th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {scoutsList.map((scout, index) => (
                                        <tr key={scout.id} className="border-b border-slate-100 text-sm">
                                          <td className="p-2 text-center font-bold text-slate-400">{index + 1}</td>
                                          <td className="p-2"><input type="text" value={scout.name} onChange={(e) => { const newList = [...scoutsList]; newList[index].name = e.target.value; setScoutsList(newList); }} className="w-full border border-slate-200 rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-amber-500 outline-none" placeholder="ชื่อ-สกุล"/></td>
                                          <td className="p-2"><input type="text" value={scout.idCard} onChange={(e) => { const newList = [...scoutsList]; newList[index].idCard = e.target.value; setScoutsList(newList); }} className="w-full border border-slate-200 rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-amber-500 outline-none" placeholder="เลข 13 หลัก"/></td>
                                          <td className="p-2"><input type="number" value={scout.amount} disabled className="w-full bg-slate-50 border border-slate-200 rounded-md px-2 py-1.5 text-xs text-center font-bold text-slate-500" /></td>
                                          <td className="p-2"><input type="text" value={scout.note} onChange={(e) => { const newList = [...scoutsList]; newList[index].note = e.target.value; setScoutsList(newList); }} className="w-full border border-slate-200 rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-amber-500 outline-none"/></td>
                                          <td className="p-2 text-center">
                                            <button onClick={() => setScoutsList(scoutsList.filter((_, i) => i !== index))} className="text-rose-400 hover:text-rose-600 p-1"><Trash2 size={14}/></button>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                              
                              <div className="pt-8 pb-4 flex flex-col sm:flex-row justify-center gap-4">
                                <button
                                  type="button"
                                  onClick={() => {
                                    localStorage.setItem('feeReportScoutsList', JSON.stringify(scoutsList));
                                    localStorage.setItem('feeReportPersonnelList', JSON.stringify(scoutPersonnelList));
                                    alert('บันทึกข้อมูลเรียบร้อยแล้ว ท่านสามารถปิดหน้านี้และกลับมาทำต่อได้ในภายหลัง');
                                  }}
                                  className="px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all bg-emerald-600 text-white hover:bg-emerald-700 shadow-md hover:shadow-lg"
                                >
                                  <Save size={18} />
                                  บันทึกข้อมูล
                                </button>
                                <button
                                  type="button"
                                  onClick={generateFeeReportPDF}
                                  disabled={isGeneratingGroupPDF}
                                  className={`px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                                    isGeneratingGroupPDF 
                                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                      : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
                                  }`}
                                >
                                  {isGeneratingGroupPDF ? <Loader2 size={18} className="animate-spin" /> : <Printer size={18} />}
                                  {isGeneratingGroupPDF ? 'กำลังสร้างเอกสาร PDF...' : 'ดาวน์โหลดแบบฟอร์ม สลช.11 (PDF)'}
                                </button>
                              </div>
                            </div>
                          ) : newRequestType === 'camp_permission' ? (
                            <div className="space-y-6">
                              {/* Regulations box */}
                              <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl space-y-1">
                                <h4 className="font-extrabold text-slate-950 text-sm flex items-center gap-1.5 text-amber-800">
                                  <span>📜</span> อ้างอิงระเบียบกระทรวงศึกษาธิการ
                                </h4>
                                <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                                  ว่าด้วยการพานักเรียนไปนอกสถานศึกษา พ.ศ. 2562 และฉบับที่ 2 พ.ศ. 2563
                                </p>
                              </div>

                              {/* Official Letter Upload */}
                              <div className="bg-white p-4 rounded-xl border border-blue-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
                                <div className="min-w-0 flex-1">
                                  <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                                    <span>📄</span> หนังสือราชการนำส่งจากโรงเรียน (บังคับ)
                                  </h4>
                                  {docInputs.campDocs?.officialLetter?.preview ? (
                                    <p className="text-xs text-emerald-600 truncate mt-1" title={docInputs.campDocs.officialLetter.name}>
                                      ✅ แนบไฟล์เรียบร้อย: {docInputs.campDocs.officialLetter.name}
                                    </p>
                                  ) : (
                                    <p className="text-xs text-rose-500 mt-1 font-semibold">
                                      ⚠️ ยังไม่ได้แนบไฟล์
                                    </p>
                                  )}
                                </div>
                                <div className="shrink-0 relative">
                                  <input
                                    type="file"
                                    accept="image/*,application/pdf"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onloadend = () => {
                                          setDocInputs({
                                            ...docInputs,
                                            campDocs: {
                                              ...docInputs.campDocs,
                                              officialLetter: { name: file.name, preview: reader.result }
                                            }
                                          });
                                        };
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                  />
                                  <button type="button" className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-lg transition-colors border border-blue-200 pointer-events-none">
                                    อัปโหลดไฟล์
                                  </button>
                                </div>
                              </div>

                              {/* Required documents grid (8 items) */}
                              <div className="space-y-4">
                                <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2 text-sm flex items-center gap-1.5">
                                  <span>📁</span> เอกสารที่ต้องเตรียมและแนบในการขออนุญาต (ครบ 8 รายการ)
                                </h4>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  {[
                                    { key: 'project', label: '1. โครงการ' },
                                    { key: 'order', label: '2. คำสั่ง' },
                                    { key: 'consent', label: '3. หนังสือขออนุญาตผู้ปกครอง' },
                                    { key: 'itinerary', label: '4. กำหนดการ' },
                                    { key: 'students', label: '5. รายชื่อนักเรียน' },
                                    { key: 'map', label: '6. แผนที่การเดินทาง' },
                                    { key: 'contingency', label: '7. แผนเผชิญเหตุ' },
                                    { key: 'insurance', label: '8. กรมธรรม์ประกันภัย' }
                                  ].map((item) => {
                                    const isUploaded = !!docInputs.campDocs?.[item.key]?.preview;
                                    const fileName = docInputs.campDocs?.[item.key]?.name;
                                    
                                    return (
                                      <div key={item.key} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between gap-4">
                                        <div className="min-w-0">
                                          <p className="text-xs font-bold text-slate-800">{item.label}</p>
                                          {isUploaded ? (
                                            <p className="text-[10px] text-emerald-600 truncate mt-0.5" title={fileName}>
                                              ✅ {fileName}
                                            </p>
                                          ) : (
                                            <p className="text-[10px] text-slate-400 mt-0.5">⚠️ ยังไม่ได้แนบไฟล์</p>
                                          )}
                                        </div>
                                        
                                        <div className="shrink-0 flex gap-1">
                                          <label className="px-2.5 py-1.5 bg-slate-100 hover:bg-yellow-400 text-slate-700 hover:text-slate-950 font-extrabold rounded-lg text-[10px] cursor-pointer transition-all border border-slate-200/50">
                                            <span>{isUploaded ? 'เปลี่ยนไฟล์' : 'อัปโหลด'}</span>
                                            <input
                                              type="file"
                                              accept="application/pdf,image/*"
                                              onChange={(e) => handleCampFileChange(e, item.key)}
                                              className="hidden"
                                            />
                                          </label>
                                          {isUploaded && (
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setDocInputs(prev => ({
                                                  ...prev,
                                                  campDocs: {
                                                    ...prev.campDocs,
                                                    [item.key]: { name: '', preview: null }
                                                  }
                                                }));
                                              }}
                                              className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                                              title="ลบไฟล์"
                                            >
                                              <X size={12} />
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Safety guidelines checks */}
                              <div className="space-y-4 pt-2">
                                <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2 text-sm flex items-center gap-1.5 text-rose-700">
                                  <span>🚨</span> กฎเหล็กความปลอดภัยการเดินทาง (ต้องกดยืนยันให้ครบถ้วน)
                                </h4>
                                
                                <div className="bg-rose-500/5 border border-rose-500/10 p-4 rounded-2xl space-y-3.5">
                                  {[
                                    { key: 'carRental', label: 'การเช่ารถ: ต้องทำสัญญากับรถที่จดทะเบียนป้ายเหลือง และ ห้ามใช้รถติดแก๊ส (NGV/LPG)' },
                                    { key: 'inspection', label: 'ตรวจสภาพ: ต้องมีใบรับรองการตรวจสภาพจากกรมการขนส่ง ไม่เกิน 30 วัน' },
                                    { key: 'insurance', label: 'ประกันภัย: โรงเรียน/หน่วยงาน ต้องทำประกันอุบัติเหตุ ให้นักเรียนและครูทุกคน' },
                                    { key: 'noNightTravel', label: 'เวลาเดินทาง: ห้ามนำนักเรียนเดินทางในเวลากลางคืน เด็ดขาด' },
                                    { key: 'driversLimit', label: 'พนักงานขับรถ: หากขับเกิน 4 ชม. ต้องมีคนขับ 2 คนสลับกัน และต้องพัก 30 นาทีทุก 4 ชม.' },
                                    { key: 'contingencyPlan', label: 'การเตรียมพร้อม: ต้องจัดทำ "แผนเผชิญเหตุ" และซักซ้อมก่อนออกเดินทาง' }
                                  ].map((rule) => (
                                    <label key={rule.key} className="flex items-start gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                                      <input
                                        type="checkbox"
                                        checked={docInputs.safetyRulesChecked?.[rule.key] || false}
                                        onChange={(e) => {
                                          setDocInputs(prev => ({
                                            ...prev,
                                            safetyRulesChecked: {
                                              ...prev.safetyRulesChecked,
                                              [rule.key]: e.target.checked
                                            }
                                          }));
                                        }}
                                        className="mt-0.5 rounded text-amber-500 focus:ring-amber-500 w-4 h-4 accent-amber-500 shrink-0"
                                      />
                                      <span className="leading-relaxed">{rule.label}</span>
                                    </label>
                                  ))}
                                </div>
                              </div>
                            </div>
                          ) : newRequestType === 'troop_setup' ? (
                            <div className="space-y-6">
                              <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl space-y-1">
                                <h4 className="font-extrabold text-slate-950 text-sm flex items-center gap-1.5 text-amber-800">
                                  <span>📝</span> แบบคำร้องขอจัดตั้งกลุ่มหรือกองลูกเสือ (สลช.1)
                                </h4>
                                <p className="text-xs text-slate-600 font-semibold">กรอกข้อมูลให้ครบถ้วนเพื่อสร้าง E-Document สลช.1 นำส่งเขตพื้นที่</p>
                              </div>

                              <div className="space-y-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                <div>
                                  <h5 className="font-bold text-slate-800 text-sm mb-3">1. ข้อมูลสถานที่จัดทำและผู้ยื่นคำร้อง (อิงตามแบบ สลช.1)</h5>
                                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                                    <input type="text" placeholder="เขียนที่ (เช่น โรงเรียน...)" value={docInputs.writtenAt} onChange={(e) => setDocInputs(prev => ({...prev, writtenAt: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="วันที่ (เช่น 1 ม.ค. 2569)" value={docInputs.docDate} onChange={(e) => setDocInputs(prev => ({...prev, docDate: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <select value={docInputs.submitTo} onChange={(e) => setDocInputs(prev => ({...prev, submitTo: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm bg-white">
                                      <option>เลขาธิการสำนักงานลูกเสือแห่งชาติ</option>
                                      <option>ผู้อำนวยการลูกเสือจังหวัด</option>
                                    </select>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <input type="text" placeholder="เช่น นายสมชาย ใจดี" value={docInputs.writerName} onChange={(e) => setDocInputs(prev => ({...prev, writerName: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="ตำแหน่ง" value={docInputs.writerPosition} onChange={(e) => setDocInputs(prev => ({...prev, writerPosition: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                  </div>
                                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-4">
                                    <input type="text" placeholder="บ้านเลขที่" value={docInputs.addressHouseNo} onChange={(e) => setDocInputs(prev => ({...prev, addressHouseNo: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="หมู่ที่" value={docInputs.addressMoo} onChange={(e) => setDocInputs(prev => ({...prev, addressMoo: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="ถนน" value={docInputs.addressRoad} onChange={(e) => setDocInputs(prev => ({...prev, addressRoad: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm md:col-span-2" />
                                    <input type="text" placeholder="แขวง/ตำบล" value={docInputs.addressSubDistrict} onChange={(e) => setDocInputs(prev => ({...prev, addressSubDistrict: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="เขต/อำเภอ" value={docInputs.addressDistrict} onChange={(e) => setDocInputs(prev => ({...prev, addressDistrict: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="จังหวัด" value={docInputs.addressProvince} onChange={(e) => setDocInputs(prev => ({...prev, addressProvince: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input type="text" placeholder="รหัสไปรษณีย์" value={docInputs.addressPostalCode} onChange={(e) => setDocInputs(prev => ({...prev, addressPostalCode: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="โทรศัพท์" value={docInputs.addressPhone} onChange={(e) => setDocInputs(prev => ({...prev, addressPhone: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                  </div>
                                </div>

                                <div className="border-t border-slate-100 pt-5">
                                  <h5 className="font-bold text-slate-800 text-sm mb-3">2. ความประสงค์การจัดตั้ง</h5>
                                  <div className="mb-4">
                                    <input type="text" placeholder="จำนวนผู้สมัครเข้าเป็นลูกเสือ (คน)" value={docInputs.applicantCount} onChange={(e) => setDocInputs(prev => ({...prev, applicantCount: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm w-full md:w-1/2" />
                                  </div>
                                  <div className="flex gap-6 mb-4">
                                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                                      <input type="radio" checked={docInputs.troopType === 'group'} onChange={() => setDocInputs(prev => ({...prev, troopType: 'group'}))} className="accent-amber-500 w-4 h-4" /> 
                                      ขอตั้งกลุ่มลูกเสือ
                                    </label>
                                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                                      <input type="radio" checked={docInputs.troopType === 'unit'} onChange={() => setDocInputs(prev => ({...prev, troopType: 'unit'}))} className="accent-amber-500 w-4 h-4" /> 
                                      ขอตั้งกองลูกเสือ
                                    </label>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    {docInputs.troopType === 'group' && (
                                      <input type="text" placeholder="กลุ่มที่..." value={docInputs.groupNumber} onChange={(e) => setDocInputs(prev => ({...prev, groupNumber: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    )}
                                    {docInputs.troopType === 'unit' && (
                                      <>
                                        <input type="text" placeholder="กองที่..." value={docInputs.troopNumber} onChange={(e) => setDocInputs(prev => ({...prev, troopNumber: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                        <input type="text" placeholder="กลุ่มที่..." value={docInputs.groupNumber} onChange={(e) => setDocInputs(prev => ({...prev, groupNumber: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                        <select value={docInputs.troopCategory} onChange={(e) => setDocInputs(prev => ({...prev, troopCategory: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm bg-white">
                                          <option>สำรอง</option><option>สามัญ</option><option>สามัญรุ่นใหญ่</option><option>วิสามัญ</option>
                                        </select>
                                        <select value={docInputs.troopBranch} onChange={(e) => setDocInputs(prev => ({...prev, troopBranch: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm bg-white">
                                          <option>เสนา</option><option>สมุทร</option><option>อากาศ</option>
                                        </select>
                                      </>
                                    )}
                                  </div>
                                </div>

                                <div className="border-t border-slate-100 pt-5">
                                  <h5 className="font-bold text-slate-800 text-sm mb-3">3. สถานที่ตั้ง และ การขอเสนอชื่อ</h5>
                                  <div className="space-y-4">
                                    <input type="text" placeholder="สถานที่ตั้ง (เลขที่, หมู่, ตำบล, อำเภอ, จังหวัด)" value={docInputs.troopLocation || [docInputs.addressHouseNo, docInputs.addressMoo && `หมู่ ${docInputs.addressMoo}`, docInputs.addressRoad && `ถ.${docInputs.addressRoad}`, docInputs.addressSubDistrict && `ต.${docInputs.addressSubDistrict}`, docInputs.addressDistrict && `อ.${docInputs.addressDistrict}`, docInputs.addressProvince && `จ.${docInputs.addressProvince}`].filter(Boolean).join(' ')} onChange={(e) => setDocInputs(prev => ({...prev, troopLocation: e.target.value}))} className="w-full border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="ขอเสนอชื่อตั้งกลุ่ม/กอง (ระบุชื่อที่ต้องการ)" value={docInputs.proposedName} onChange={(e) => setDocInputs(prev => ({...prev, proposedName: e.target.value}))} className="w-full border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                  </div>
                                </div>

                                <div className="border-t border-slate-100 pt-5">
                                  <h5 className="font-bold text-slate-800 text-sm mb-3">4. รายชื่อผู้บังคับบัญชาลูกเสือ</h5>
                                  <div className="space-y-3">
                                    {docInputs.commanders.map((cmd, idx) => (
                                      <div key={idx} className="flex flex-col sm:flex-row gap-3">
                                        <div className="flex-1 flex gap-3">
                                          <input type="text" placeholder={`3.${idx+1} ชื่อ-สกุล`} value={cmd.name} onChange={(e) => { const newCmds = [...docInputs.commanders]; newCmds[idx].name = e.target.value; setDocInputs(prev => ({...prev, commanders: newCmds}))}} className="w-1/2 border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                          <select value={cmd.qualification} onChange={(e) => { const newCmds = [...docInputs.commanders]; newCmds[idx].qualification = e.target.value; setDocInputs(prev => ({...prev, commanders: newCmds}))}} className="w-1/2 border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm bg-white"><option value="">-- เลือกวุฒิ --</option><option>ไม่มีวุฒิทางลูกเสือ</option><optgroup label="ลูกเสือสำรอง"><option>C.B.T.C.</option><option>C.A.T.C.</option><option>C.W.B.</option></optgroup><optgroup label="ลูกเสือสามัญ"><option>S.B.T.C.</option><option>S.A.T.C.</option><option>S.W.B.</option></optgroup><optgroup label="ลูกเสือสามัญรุ่นใหญ่"><option>S.S.B.T.C.</option><option>S.S.A.T.C.</option><option>S.S.W.B.</option></optgroup><optgroup label="ลูกเสือวิสามัญ"><option>R.B.T.C.</option><option>R.A.T.C.</option><option>R.W.B.</option></optgroup><optgroup label="ขั้นระดับสูง"><option>A.L.T.C.</option><option>A.L.T.</option><option>L.T.C.</option><option>L.T.</option></optgroup></select>
                                        </div>
                                        {idx === docInputs.commanders.length - 1 && idx < 2 && (
                                          <button type="button" onClick={() => setDocInputs(prev => ({...prev, commanders: [...prev.commanders, {name: '', qualification: ''}]}))} className="shrink-0 px-4 py-2 bg-slate-900 text-yellow-400 font-bold rounded-xl text-xs hover:bg-slate-800 transition-colors">
                                            + เพิ่มรายชื่อ
                                          </button>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                <div className="border-t border-slate-100 pt-5">
                                  <h5 className="font-bold text-slate-800 text-sm mb-3">5. สร้างแบบฟอร์ม สลช.1 (PDF)</h5>
                                  
                                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl mb-4">
                                    <h6 className="text-xs text-slate-500 font-semibold mb-3">ชื่อผู้ลงนาม/ผู้ยื่นคำร้อง (ที่จะปรากฏท้ายแบบฟอร์ม)</h6>
                                    <div className="flex flex-col sm:flex-row gap-3">
                                      <input type="text" placeholder="เช่น นายสมชาย ใจดี" value={docInputs.writerName} onChange={(e) => setDocInputs(prev => ({...prev, writerName: e.target.value}))} className="flex-1 border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                      <input type="text" placeholder="ตำแหน่ง" value={docInputs.writerPosition} onChange={(e) => setDocInputs(prev => ({...prev, writerPosition: e.target.value}))} className="flex-1 border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    </div>
                                  </div>
                                  <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-start gap-3 mb-4">
                                    <Info className="text-amber-600 shrink-0 mt-0.5" size={16} />
                                    <div className="text-xs text-amber-800 space-y-1">
                                      <p className="font-bold">ขั้นตอนการจัดทำเอกสาร สลช.1</p>
                                      <p>1. กดปุ่มสร้าง PDF ด้านล่าง ระบบจะนำข้อมูลทั้งหมดไปวาดลงบนกระดาษแบบฟอร์ม สลช.1 ตามมาตรฐานราชการให้ทันที</p>
                                      <p>2. นำไฟล์ PDF ที่ดาวน์โหลดไปพิมพ์ (Print) และให้ผู้อำนวยการลูกเสือโรงเรียนลงนามให้เรียบร้อย</p>
                                      <p>3. ถ่ายภาพหรือสแกนไฟล์ที่ลงนามแล้ว เพื่อนำมาอัพโหลดในขั้นตอนที่ 6 ด้านล่าง</p>
                                      <p>4. เสนอ หนังสือราชการ พร้อม เอกสารลงนามฉบับจริง ที่เขตพื้นที่การศึกษา เพื่อเสนอ สำนักงานลูกเสือแห่งชาติ</p>
                                    </div>
                                  </div>
                                  <button type="button" onClick={() => generateSLC1PDF()} className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-yellow-400 font-extrabold px-6 py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm">
                                    <Download size={18} />
                                    <span>สร้างและดาวน์โหลดไฟล์ สลช.1 (PDF)</span>
                                  </button>
                                </div>

                                <div className="border-t border-slate-100 pt-5">
                                  <h5 className="font-bold text-slate-800 text-sm mb-3">6. แนบไฟล์เอกสาร สลช.1 (PDF) ที่ลงนามแล้ว</h5>
                                  <div className="space-y-4">
                                    <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors">
                                      <input type="file" id="slc1-upload" className="hidden" accept=".pdf" onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                          setDocInputs(prev => ({...prev, uploadedPdfName: e.target.files[0].name, uploadedPdfPreview: '/images/mock-pdf-preview.png'}));
                                        }
                                      }} />
                                      <label htmlFor="slc1-upload" className="cursor-pointer flex flex-col items-center">
                                        <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-3">
                                          <Upload size={24} />
                                        </div>
                                        <span className="font-bold text-slate-700 text-sm">คลิกเพื่ออัปโหลดไฟล์ สลช.1 (PDF) ที่ลงนามแล้ว</span>
                                        <span className="text-xs text-slate-400 mt-1">ขนาดไฟล์ไม่เกิน 5MB</span>
                                      </label>
                                    </div>
                                    {docInputs.uploadedPdfName && (
                                      <div className="bg-emerald-50 text-emerald-700 p-3 rounded-lg text-xs font-semibold flex items-center gap-2 border border-emerald-200">
                                        <CheckCircle2 size={16} />
                                        <span>แนบไฟล์เรียบร้อย: {docInputs.uploadedPdfName}</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : newRequestType === 'leader_appointment' ? (
                            <div className="space-y-6">
                              <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl space-y-1">
                                <h4 className="font-extrabold text-slate-950 text-sm flex items-center gap-1.5 text-amber-800">
                                  <span>📝</span> ใบสมัครเป็นผู้บังคับบัญชาลูกเสือ (สลช.2)
                                </h4>
                                <p className="text-xs text-slate-600 font-semibold">กรอกข้อมูลให้ครบถ้วนเพื่อสร้างเอกสาร สลช.2 (PDF) สำหรับนำไปให้ผู้อำนวยการลงนาม</p>
                              </div>

                              <div className="space-y-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                
                                {/* 1. ข้อมูลสถานที่ทำเอกสาร */}
                                <div>
                                  <h5 className="font-bold text-slate-800 text-sm mb-3">1. ข้อมูลการจัดทำเอกสาร</h5>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input type="text" placeholder="เขียนที่ (เช่น โรงเรียน...)" value={docInputs.slc2WrittenAt} onChange={(e) => setDocInputs(prev => ({...prev, slc2WrittenAt: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="วันที่ (เช่น 1 มกราคม 2568)" value={docInputs.slc2DocDate} onChange={(e) => setDocInputs(prev => ({...prev, slc2DocDate: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <div className="md:col-span-2">
                                      <select value={docInputs.slc2SubmitTo} onChange={(e) => setDocInputs(prev => ({...prev, slc2SubmitTo: e.target.value}))} className="w-full border border-slate-200 focus:border-amber-500 outline-none p-2.5 rounded-xl text-sm bg-white">
                                        <option value="เลขาธิการสำนักงานลูกเสือแห่งชาติ">ยื่นคำร้องต่อ เลขาธิการสำนักงานลูกเสือแห่งชาติ</option>
                                        <option value="ผู้อำนวยการลูกเสือจังหวัด">ยื่นคำร้องต่อ ผู้อำนวยการลูกเสือจังหวัด</option>
                                      </select>
                                    </div>
                                  </div>
                                </div>

                                {/* 2. ข้อมูลส่วนตัวผู้สมัคร */}
                                <div className="border-t border-slate-100 pt-5">
                                  <h5 className="font-bold text-slate-800 text-sm mb-3">2. ข้อมูลผู้สมัคร (ข้าพเจ้า)</h5>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <input type="text" placeholder="เช่น นายสมชาย ใจดี" value={docInputs.writerName} onChange={(e) => setDocInputs(prev => ({...prev, writerName: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm md:col-span-2" />
                                    <input type="text" placeholder="เลขประจำตัวประชาชน 13 หลัก" value={docInputs.applicantIdCard} onChange={(e) => setDocInputs(prev => ({...prev, applicantIdCard: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    
                                    <input type="text" placeholder="อาชีพ" value={docInputs.applicantOccupation} onChange={(e) => setDocInputs(prev => ({...prev, applicantOccupation: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="ตำแหน่งปัจจุบัน" value={docInputs.applicantPosition} onChange={(e) => setDocInputs(prev => ({...prev, applicantPosition: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm md:col-span-2" />
                                    
                                    <input type="text" placeholder="วันเดือนปีเกิด (เช่น 1 ม.ค. 2530)" value={docInputs.applicantDob} onChange={(e) => setDocInputs(prev => ({...prev, applicantDob: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm md:col-span-2" />
                                    <input type="text" placeholder="อายุ (ปี)" value={docInputs.applicantAge} onChange={(e) => setDocInputs(prev => ({...prev, applicantAge: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    
                                    <input type="text" placeholder="สถานศึกษา" value={docInputs.slc2SchoolName} onChange={(e) => setDocInputs(prev => ({...prev, slc2SchoolName: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm md:col-span-3" />
                                    <input type="text" placeholder="โรงเรียน: แขวง/ตำบล" value={docInputs.slc2SchoolSubDistrict} onChange={(e) => setDocInputs(prev => ({...prev, slc2SchoolSubDistrict: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="โรงเรียน: เขต/อำเภอ" value={docInputs.slc2SchoolDistrict} onChange={(e) => setDocInputs(prev => ({...prev, slc2SchoolDistrict: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="โรงเรียน: จังหวัด" value={docInputs.slc2SchoolProvince} onChange={(e) => setDocInputs(prev => ({...prev, slc2SchoolProvince: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                                    <div className="md:col-span-4"><h6 className="text-xs text-slate-500 font-semibold mb-1">ที่อยู่ที่ติดต่อได้</h6></div>
                                    <input type="text" placeholder="อยู่บ้านเลขที่" value={docInputs.slc2AddressHouseNo} onChange={(e) => setDocInputs(prev => ({...prev, slc2AddressHouseNo: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="หมู่ที่" value={docInputs.slc2AddressMoo} onChange={(e) => setDocInputs(prev => ({...prev, slc2AddressMoo: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="ถนน" value={docInputs.slc2AddressRoad} onChange={(e) => setDocInputs(prev => ({...prev, slc2AddressRoad: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm md:col-span-2" />
                                    <input type="text" placeholder="แขวง/ตำบล" value={docInputs.slc2AddressSubDistrict} onChange={(e) => setDocInputs(prev => ({...prev, slc2AddressSubDistrict: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="เขต/อำเภอ" value={docInputs.slc2AddressDistrict} onChange={(e) => setDocInputs(prev => ({...prev, slc2AddressDistrict: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="จังหวัด" value={docInputs.slc2AddressProvince} onChange={(e) => setDocInputs(prev => ({...prev, slc2AddressProvince: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="รหัสไปรษณีย์" value={docInputs.slc2AddressPostalCode} onChange={(e) => setDocInputs(prev => ({...prev, slc2AddressPostalCode: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="โทรศัพท์" value={docInputs.slc2AddressPhone} onChange={(e) => setDocInputs(prev => ({...prev, slc2AddressPhone: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm md:col-span-2" />
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                    <div className="md:col-span-2"><h6 className="text-xs text-slate-500 font-semibold mb-1">วุฒิทางลูกเสือ</h6></div>
                                    <select value={docInputs.applicantScoutQual} onChange={(e) => setDocInputs(prev => ({...prev, applicantScoutQual: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm bg-white"><option value="">-- เลือกวุฒิทางลูกเสือ --</option><option>ไม่มีวุฒิทางลูกเสือ</option><optgroup label="ลูกเสือสำรอง"><option>C.B.T.C.</option><option>C.A.T.C.</option><option>C.W.B.</option></optgroup><optgroup label="ลูกเสือสามัญ"><option>S.B.T.C.</option><option>S.A.T.C.</option><option>S.W.B.</option></optgroup><optgroup label="ลูกเสือสามัญรุ่นใหญ่"><option>S.S.B.T.C.</option><option>S.S.A.T.C.</option><option>S.S.W.B.</option></optgroup><optgroup label="ลูกเสือวิสามัญ"><option>R.B.T.C.</option><option>R.A.T.C.</option><option>R.W.B.</option></optgroup><optgroup label="ขั้นระดับสูง"><option>A.L.T.C.</option><option>A.L.T.</option><option>L.T.C.</option><option>L.T.</option></optgroup></select>
                                    <input type="text" placeholder="ประเภท (เช่น สามัญรุ่นใหญ่)" value={docInputs.slc2ScoutType} onChange={(e) => setDocInputs(prev => ({...prev, slc2ScoutType: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                  </div>
                                </div>

                                {/* 3. ตำแหน่งที่ขอสมัคร */}
                                <div className="border-t border-slate-100 pt-5">
                                  <h5 className="font-bold text-slate-800 text-sm mb-3">3. ตำแหน่งที่ขอสมัคร</h5>
                                  <select value={docInputs.leaderPosition} onChange={(e) => setDocInputs(prev => ({...prev, leaderPosition: e.target.value}))} className="w-full border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm bg-white mb-4">
                                    <option value="ผู้อำนวยการลูกเสือโรงเรียน">ผู้อำนวยการลูกเสือโรงเรียน</option>
                                    <option value="รองผู้อำนวยการลูกเสือโรงเรียน">รองผู้อำนวยการลูกเสือโรงเรียน</option>
                                    <option value="ผู้กำกับกลุ่มลูกเสือ">ผู้กำกับกลุ่มลูกเสือ</option>
                                    <option value="รองผู้กำกับกลุ่มลูกเสือ">รองผู้กำกับกลุ่มลูกเสือ</option>
                                    <option value="ผู้กำกับกองลูกเสือ">ผู้กำกับกองลูกเสือ</option>
                                    <option value="รองผู้กำกับกองลูกเสือ">รองผู้กำกับกองลูกเสือ</option>
                                  </select>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {(docInputs.leaderPosition === 'ผู้อำนวยการลูกเสือโรงเรียน' || docInputs.leaderPosition === 'รองผู้อำนวยการลูกเสือโรงเรียน') && (
                                      <input type="text" placeholder="สังกัด กองลูกเสือโรงเรียน..." value={docInputs.slc2ApplyUnitName} onChange={(e) => setDocInputs(prev => ({...prev, slc2ApplyUnitName: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm md:col-span-2" />
                                    )}
                                    {(docInputs.leaderPosition === 'ผู้กำกับกลุ่มลูกเสือ' || docInputs.leaderPosition === 'รองผู้กำกับกลุ่มลูกเสือ') && (
                                      <>
                                        <input type="text" placeholder="กลุ่มที่..." value={docInputs.slc2ApplyGroupNo} onChange={(e) => setDocInputs(prev => ({...prev, slc2ApplyGroupNo: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                        <select value={docInputs.slc2ApplyBranch} onChange={(e) => setDocInputs(prev => ({...prev, slc2ApplyBranch: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm">
                                          <option value="">เลือกเหล่า...</option>
                                          <option value="เหล่าเสนา">เหล่าเสนา</option>
                                          <option value="เหล่าสมุทร">เหล่าสมุทร</option>
                                          <option value="เหล่าอากาศ">เหล่าอากาศ</option>
                                        </select>
                                        <input type="text" placeholder="สังกัด กลุ่มลูกเสือ..." value={docInputs.slc2ApplyUnitName} onChange={(e) => setDocInputs(prev => ({...prev, slc2ApplyUnitName: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm md:col-span-2" />
                                      </>
                                    )}
                                    {(docInputs.leaderPosition === 'ผู้กำกับกองลูกเสือ' || docInputs.leaderPosition === 'รองผู้กำกับกองลูกเสือ') && (
                                      <>
                                        <input type="text" placeholder="ประเภท (เช่น สามัญรุ่นใหญ่)" value={docInputs.slc2ApplyType} onChange={(e) => setDocInputs(prev => ({...prev, slc2ApplyType: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                        <input type="text" placeholder="กองที่..." value={docInputs.slc2ApplyTroopNo} onChange={(e) => setDocInputs(prev => ({...prev, slc2ApplyTroopNo: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                        <input type="text" placeholder="กลุ่มที่..." value={docInputs.slc2ApplyGroupNo} onChange={(e) => setDocInputs(prev => ({...prev, slc2ApplyGroupNo: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                        <select value={docInputs.slc2ApplyBranch} onChange={(e) => setDocInputs(prev => ({...prev, slc2ApplyBranch: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm">
                                          <option value="">เลือกเหล่า...</option>
                                          <option value="เหล่าเสนา">เหล่าเสนา</option>
                                          <option value="เหล่าสมุทร">เหล่าสมุทร</option>
                                          <option value="เหล่าอากาศ">เหล่าอากาศ</option>
                                        </select>
                                        <input type="text" placeholder="สังกัด กองลูกเสือ..." value={docInputs.slc2ApplyUnitName} onChange={(e) => setDocInputs(prev => ({...prev, slc2ApplyUnitName: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm md:col-span-2" />
                                      </>
                                    )}
                                  </div>
                                </div>

                                {/* 4. ผู้รับรอง */}
                                <div className="border-t border-slate-100 pt-5">
                                  <h5 className="font-bold text-slate-800 text-sm mb-3">4. คำรับรองของผู้บริหาร</h5>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input type="text" placeholder="ชื่อ-นามสกุล (ข้าพเจ้า...)" value={docInputs.endorserName} onChange={(e) => setDocInputs(prev => ({...prev, endorserName: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm md:col-span-2" />
                                    <input type="text" placeholder="ตำแหน่งทางลูกเสือ" value={docInputs.slc2EndorserScoutPos} onChange={(e) => setDocInputs(prev => ({...prev, slc2EndorserScoutPos: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="สังกัด" value={docInputs.slc2EndorserAffiliation} onChange={(e) => setDocInputs(prev => ({...prev, slc2EndorserAffiliation: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                                    <div className="md:col-span-4"><h6 className="text-xs text-slate-500 font-semibold mb-1">ที่อยู่ของผู้รับรอง</h6></div>
                                    <input type="text" placeholder="อยู่บ้านเลขที่" value={docInputs.slc2EndorserAddressHouseNo} onChange={(e) => setDocInputs(prev => ({...prev, slc2EndorserAddressHouseNo: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="หมู่ที่" value={docInputs.slc2EndorserAddressMoo} onChange={(e) => setDocInputs(prev => ({...prev, slc2EndorserAddressMoo: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="ถนน" value={docInputs.slc2EndorserAddressRoad} onChange={(e) => setDocInputs(prev => ({...prev, slc2EndorserAddressRoad: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm md:col-span-2" />
                                    <input type="text" placeholder="ตำบล" value={docInputs.slc2EndorserAddressSubDistrict} onChange={(e) => setDocInputs(prev => ({...prev, slc2EndorserAddressSubDistrict: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="อำเภอ" value={docInputs.slc2EndorserAddressDistrict} onChange={(e) => setDocInputs(prev => ({...prev, slc2EndorserAddressDistrict: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="จังหวัด" value={docInputs.slc2EndorserAddressProvince} onChange={(e) => setDocInputs(prev => ({...prev, slc2EndorserAddressProvince: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                    <input type="text" placeholder="โทรศัพท์" value={docInputs.slc2EndorserAddressPhone} onChange={(e) => setDocInputs(prev => ({...prev, slc2EndorserAddressPhone: e.target.value}))} className="border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none p-2.5 rounded-xl text-sm" />
                                  </div>
                                </div>

                                <div className="border-t border-slate-100 pt-5">
                                  <button type="button" onClick={() => generateSLC2PDF()} className="w-full bg-slate-900 text-white font-bold py-3.5 rounded-xl shadow-lg hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                                    <Download size={18} />
                                    สร้างและดาวน์โหลดไฟล์ สลช.2 (PDF)
                                  </button>
                                  <p className="text-xs text-center text-slate-500 mt-2">
                                    * กรุณาดาวน์โหลด สลช.2 แล้วนำไปพิมพ์เพื่อให้ผู้อำนวยการลงนาม ก่อนอัพโหลดไฟล์กลับเข้าระบบ
                                  </p>
                                </div>

                                <div className="border-t border-slate-100 pt-5">
                                  <h5 className="font-bold text-slate-800 text-sm mb-3">5. แนบไฟล์เอกสาร สลช.2 (PDF) ที่ลงนามแล้ว</h5>
                                  <div className="border-2 border-dashed border-amber-200 hover:border-amber-400 bg-amber-50/50 rounded-2xl p-6 text-center cursor-pointer relative transition-colors">
                                    <input
                                      type="file"
                                      accept="application/pdf"
                                      onChange={(e) => handleFileChange(e, 'pdf')}
                                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    />
                                    {!docInputs.uploadedPdfPreview ? (
                                      <div className="flex flex-col items-center justify-center space-y-2">
                                        <div className="p-3 bg-white rounded-full shadow-sm text-amber-500">
                                          <Upload size={24} />
                                        </div>
                                        <div className="text-xs font-semibold">
                                          <p className="text-amber-900">อัปโหลดไฟล์ สลช.2 ที่ลงนามแล้ว (PDF)</p>
                                          <p className="text-amber-600/70 mt-1">ขนาดไม่เกิน 10MB</p>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="flex items-center justify-center gap-3 text-sm font-bold text-green-600 bg-green-50 p-3 rounded-xl border border-green-200">
                                        <CheckCircle2 size={16} />
                                        <span>แนบไฟล์เรียบร้อย: {docInputs.uploadedPdfName}</span>
                                      </div>
                                    )}
                                  </div>
                                </div>

                              </div>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2 text-md">
                                แนบใบคำร้อง PDF เพื่อส่งคำร้อง ({newRequestType})
                              </h4>
                              <div className="border-2 border-dashed border-slate-200 hover:border-amber-400 rounded-2xl p-8 bg-slate-50 text-center cursor-pointer relative">
                                <input
                                  type="file"
                                  accept="application/pdf"
                                  onChange={(e) => handleFileChange(e, 'pdf')}
                                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <div className="flex flex-col items-center justify-center space-y-2">
                                  <div className="p-3 bg-white rounded-full shadow-sm text-slate-400">
                                    <Upload size={24} />
                                  </div>
                                  <div className="text-xs font-semibold">
                                    <p className="text-slate-700">ลากไฟล์เอกสารคำขอ หรือคลิกเพื่ออัปโหลด</p>
                                    <p className="text-slate-400 mt-1">เฉพาะรูปแบบไฟล์ PDF ขนาดไม่เกิน 10MB</p>
                                  </div>
                                </div>
                              </div>

                              {docInputs.uploadedPdfPreview && (
                                <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-center justify-between">
                                  <div className="flex items-center gap-2 overflow-hidden">
                                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                                    <span className="text-xs font-semibold text-emerald-800 truncate">{docInputs.uploadedPdfName}</span>
                                  </div>
                                  <button
                                    onClick={() => setDocInputs(prev => ({ ...prev, uploadedPdfPreview: null, uploadedPdfName: '' }))}
                                    className="p-1 text-rose-500 hover:bg-rose-100 rounded-lg transition-all"
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Step 3: Checkout and QR payment slip upload (Only for СЛช.11) */}
                      {wizardStep === 3 && newRequestType === 'fee_report' && (
                        <div className="space-y-6">
                          <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-start gap-3">
                            <Info className="text-amber-600 shrink-0 mt-0.5" size={16} />
                            <div className="text-xs text-amber-800 space-y-1">
                              <p className="font-bold">วิธีการชำระเงินค่านำส่งเงินบำรุงลูกเสือ สพม.กท 1</p>
                              <p>1. สแกน QR Code เพื่อโอนจ่ายเงินเต็มยอดนำส่งสุทธิทางด้านขวา</p>
                              <p>2. หรือ โอนเงินผ่านเลขบัญชีของทาง สพม.กท 1 ตามรายละเอียดที่ระบุ</p>
                              <p>3. ถ่ายภาพหรือจัดเตรียม E-Slip จากแอพพลิเคชั่นธนาคารเพื่ออัปโหลดส่งรายงาน</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="border border-slate-200 rounded-2xl p-6 bg-slate-50 flex flex-col items-center justify-center space-y-4">
                              <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">สแกนชำระผ่าน PromptPay หรือโอนเข้าบัญชี</span>
                              <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col items-center shadow-inner w-full text-center">
                                {/* <div className="p-2 border border-slate-100 rounded-xl bg-white mb-4">
                                  <QRCodeSVG value={promptPayPayload} size={150} />
                                </div> */}
                                <div className="bg-blue-600 text-white py-1 px-4 text-[10px] font-bold tracking-wide rounded-md mb-4">
                                  <span>{BANK_INFO.bankName}</span>
                                </div>
                                <div className="text-center space-y-2 mb-4">
                                  <p className="text-xs text-slate-500 font-bold">ชื่อบัญชี</p>
                                  <p className="text-sm font-extrabold text-slate-900">{BANK_INFO.accountName}</p>
                                  <p className="text-xs text-slate-500 font-bold mt-3">เลขที่บัญชี</p>
                                  <p className="text-2xl font-mono font-black text-blue-700 tracking-wider">{BANK_INFO.accountNo}</p>
                                </div>
                                <div className="text-center mt-2 border-t border-slate-100 pt-4 w-full">
                                  <p className="text-xs text-slate-400 font-bold">ยอดเงินนำส่งสุทธิ</p>
                                  <p className="text-xl font-extrabold text-slate-900">฿{breakdown.netAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-4">
                              <label className="block text-sm font-semibold text-slate-800">อัปโหลดสลิปหลักฐานการโอนเงิน (E-Slip)</label>
                              <div className="border-2 border-dashed border-slate-200 hover:border-amber-400 rounded-2xl p-6 bg-slate-50 text-center cursor-pointer relative">
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handleFileChange(e, 'slip')}
                                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <div className="flex flex-col items-center justify-center space-y-2">
                                  <div className="p-3 bg-white rounded-full shadow-sm text-slate-500">
                                    <Upload size={24} />
                                  </div>
                                  <div className="text-xs font-semibold">
                                    <p className="text-slate-850">ลากไฟล์สลิป หรือคลิกเพื่ออัปโหลด</p>
                                    <p className="text-slate-400 mt-1">รองรับ JPG, PNG ขนาดสูงสุด 5MB</p>
                                  </div>
                                </div>
                              </div>

                              {docInputs.slipPreview && (
                                <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-center justify-between">
                                  <div className="flex items-center gap-2 overflow-hidden">
                                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                                    <span className="text-xs font-semibold text-emerald-800 truncate">{docInputs.slipName}</span>
                                  </div>
                                  <button
                                    onClick={() => setDocInputs(prev => ({ ...prev, slipPreview: null, slipName: '' }))}
                                    className="p-1 text-rose-500 hover:bg-rose-100 rounded-lg transition-all"
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="border-t border-slate-100 pt-6 flex justify-between">
                        {wizardStep > 1 ? (
                          <button
                            type="button"
                            onClick={handlePrevStep}
                            className="py-2.5 px-5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-sm transition-all flex items-center gap-1 cursor-pointer"
                          >
                            <ArrowLeft size={16} />
                            <span>ย้อนกลับ</span>
                          </button>
                        ) : (
                          <div></div>
                        )}

                        {newRequestType === 'fee_report' ? (
                          wizardStep < 3 ? (
                            <button
                              type="button"
                              onClick={handleNextStep}
                              className="py-2.5 px-6 bg-slate-950 hover:bg-slate-900 text-yellow-400 font-extrabold rounded-xl text-sm transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <span>ขั้นตอนถัดไป</span>
                              <ChevronRight size={16} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={handleSubmitDocument}
                              className="py-2.5 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-sm transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                            >
                              <CheckCircle2 size={16} />
                              <span>ส่งข้อมูลและชำระเงิน</span>
                            </button>
                          )
                        ) : (
                          wizardStep < 2 ? (
                            <button
                              type="button"
                              onClick={handleNextStep}
                              className="py-2.5 px-6 bg-slate-950 hover:bg-slate-900 text-yellow-400 font-extrabold rounded-xl text-sm transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <span>ขั้นตอนถัดไป</span>
                              <ChevronRight size={16} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={handleSubmitDocument}
                              className="py-2.5 px-6 bg-slate-950 hover:bg-slate-900 text-yellow-400 font-extrabold rounded-xl text-sm transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                            >
                              <CheckCircle2 size={16} />
                              <span>นำส่งเอกสารคำขอ</span>
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    {newRequestType === 'fee_report' && (
                      <aside className="w-full lg:w-80 bg-slate-50 border border-slate-200 rounded-2xl p-6 shrink-0 space-y-6">
                        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                          <CreditCard size={18} className="text-slate-500" />
                          <h4 className="font-bold text-slate-800 text-sm">การจัดเก็บงบประมาณ สลช.11</h4>
                        </div>

                        <div className="space-y-4">
                          <div className="flex justify-between text-xs font-semibold text-slate-400">
                            <span>ประเภทสมาชิก</span>
                            <span>สัดส่วนนำส่ง สพม.</span>
                          </div>
                          
                          <div className="space-y-2 border-b border-slate-200 pb-4 text-xs font-semibold text-slate-600">
                            <div className="flex justify-between">
                              <span>ลูกเสือ/เนตรนารี: {breakdown.totalScoutsCount} คน</span>
                              <span>฿{breakdown.scoutSubmittedAmt.toLocaleString('en-US')}.-</span>
                            </div>
                            <div className="flex justify-between text-emerald-600 pl-3">
                              <span>• หักไว้บำรุงกอง (3.15/คน)</span>
                              <span>-{breakdown.scoutSchoolRetained.toLocaleString('en-US')}.-</span>
                            </div>
                            
                            <div className="flex justify-between pt-1">
                              <span>ผบ. รายปี ({docInputs.leadersAnnual} คน x 30.-)</span>
                              <span>฿{breakdown.leadersAnnualAmt.toLocaleString('en-US')}.-</span>
                            </div>
                            <div className="flex justify-between">
                              <span>ผบ. ตลอดชีพ ({docInputs.leadersLifetime} คน x 300.-)</span>
                              <span>฿{breakdown.leadersLifetimeAmt.toLocaleString('en-US')}.-</span>
                            </div>
                            <div className="flex justify-between">
                              <span>เจ้าหน้าที่ ตลอดชีพ ({docInputs.officialsLifetime} คน x 300.-)</span>
                              <span>฿{breakdown.officialsLifetimeAmt.toLocaleString('en-US')}.-</span>
                            </div>
                          </div>

                          <div className="flex flex-col space-y-1 bg-yellow-400 text-slate-950 p-4 rounded-xl border border-yellow-300 shadow-sm relative overflow-hidden">
                            <div className="absolute right-0 top-0 opacity-10 translate-x-4 -translate-y-4">
                              <Sparkles size={80} />
                            </div>
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-800">ยอดเงินนำส่งสุทธิ</span>
                            <span className="text-3xl font-extrabold leading-none">
                              ฿{breakdown.netAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                        </div>

                        <div className="bg-white border border-slate-100 p-4 rounded-xl text-xs space-y-2">
                          <span className="font-extrabold text-[9px] uppercase tracking-wider text-slate-400">บัญชีโอน สพม.กท 1</span>
                          <div className="space-y-1 text-slate-600 font-medium">
                            <p className="font-bold text-slate-800">{BANK_INFO.bankName}</p>
                            <p className="text-[10px] leading-relaxed">{BANK_INFO.accountName}</p>
                            <p className="font-mono text-slate-900 font-bold">{BANK_INFO.accountNo}</p>
                          </div>
                        </div>
                      </aside>
                    )}
                  </div>
                </div>
              )}


              {/* VIEW: SCOUTTHAIAND.ORG TRAINING & MEDAL SYSTEMS */}
              {activeTab === 'training' && ['school', 'admin'].includes(user?.role) && (
                <div className="space-y-8">
                  {/* Banner */}
                  <div className="bg-gradient-to-r from-[#eab308] to-[#ca8a04] text-slate-950 rounded-2xl p-6 md:p-8 shadow-lg border border-yellow-500/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
                    <div className="absolute right-0 top-0 text-slate-950/5 translate-x-12 -translate-y-12">
                      <GraduationCap size={200} />
                    </div>
                    <div className="space-y-2 relative z-10 font-sarabun">
                      <div className="inline-flex items-center gap-1.5 bg-slate-950/10 px-3 py-1 rounded-full text-xs font-bold border border-slate-950/15">
                        <GraduationCap size={12} />
                        <span>Wood Badge Services</span>
                      </div>
                      <h2 className="text-2xl font-black md:text-3xl">ระบบฝึกอบรมบุคลากรลูกเสือ</h2>
                      <p className="text-sm text-slate-900 font-semibold max-w-xl">
                        สมัครอบรมวิชาผู้กำกับลูกเสือ (Wood Badge) ขั้นความรู้เบื้องต้นและชั้นสูง
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-8">
                    
                    {/* LEFT CONTAINER: Course list */}
                    <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm space-y-6">
                      <h3 className="font-extrabold text-lg text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                        <GraduationCap className="text-yellow-500" size={20} />
                        <span>หลักสูตรฝึกอบรมที่กำลังเปิดรับสมัคร</span>
                      </h3>

                      <div className="space-y-4">
                        {MOCK_COURSES.map(course => {
                          const isRegistered = registrations.some(r => r.courseId === course.id);
                          const regStatus = registrations.find(r => r.courseId === course.id)?.status;

                          return (
                            <div key={course.id} className="border border-slate-200/80 rounded-xl p-4 hover:border-yellow-400 hover:bg-yellow-50/5 transition-all space-y-3">
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className="text-[9px] font-extrabold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md uppercase">
                                    {course.code}
                                  </span>
                                  <h4 className="font-bold text-sm text-slate-800 mt-1">{course.name}</h4>
                                  <p className="text-[10px] text-slate-400 mt-0.5">{course.level}</p>
                                </div>
                                <span className="text-sm font-extrabold text-slate-900 shrink-0">฿{course.fee.toLocaleString('en-US')}</span>
                              </div>

                              <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
                                <span>วันที่: {course.dates}</span>
                                <span>สถานที่: {course.location}</span>
                              </div>

                              <div className="pt-2 border-t border-slate-100 flex justify-end">
                                {isRegistered ? (
                                  regStatus === 'completed' ? (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                      <CheckCircle size={12} />
                                      <span>ลงทะเบียนเสร็จสมบูรณ์</span>
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                      <Clock size={12} />
                                      <span>รอการตรวจสอบการชำระเงิน</span>
                                    </span>
                                  )
                                ) : (
                                  <button
                                    onClick={() => setSelectedCourse(course)}
                                    className="py-1.5 px-4 bg-slate-950 hover:bg-yellow-400 hover:text-slate-950 text-yellow-400 font-extrabold rounded-lg text-xs transition-all cursor-pointer shadow-sm"
                                  >
                                    สมัครเข้ารับการอบรม
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* VIEW: MEDAL REQUEST SYSTEM */}
              {activeTab === 'medal_request' && ['school', 'admin'].includes(user?.role) && (
                <div className="space-y-8">
                  {/* Banner */}
                  <div className="bg-gradient-to-r from-[#eab308] to-[#ca8a04] text-slate-950 rounded-2xl p-6 md:p-8 shadow-lg border border-yellow-500/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
                    <div className="absolute right-0 top-0 text-slate-950/5 translate-x-12 -translate-y-12">
                      <Award size={200} />
                    </div>
                    <div className="space-y-2 relative z-10 font-sarabun">
                      <div className="inline-flex items-center gap-1.5 bg-slate-950/10 px-3 py-1 rounded-full text-xs font-bold border border-slate-950/15">
                        <AwardIcon size={12} />
                        <span>Citation Services</span>
                      </div>
                      <h2 className="text-2xl font-black md:text-3xl">ระบบเสนอขอพระราชทานเหรียญลูกเสือสดุดี</h2>
                      <p className="text-sm text-slate-900 font-semibold max-w-xl">
                        ยื่นขอพระราชทานเหรียญลูกเสือสดุดีเพื่อสะสมความดีความชอบ สำหรับผู้บังคับบัญชาลูกเสือและผู้สนับสนุน
                      </p>
                    </div>
                  </div>

                  <div className="max-w-3xl mx-auto">
                    <div className="bg-white rounded-2xl border border-slate-200/60 p-6 md:p-8 shadow-sm space-y-6">
                      <h3 className="font-extrabold text-lg text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                        <Award className="text-yellow-500" size={20} />
                        <span>เสนอขอพระราชทานเหรียญลูกเสือสดุดี</span>
                      </h3>

                      <form onSubmit={handleMedalSubmit} className="space-y-4 text-sm font-semibold">
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">ชั้นเหรียญลูกเสือสดุดีที่ต้องการเสนอขอ</label>
                          <select
                            value={medalInputs.medalClass}
                            onChange={(e) => setMedalInputs(prev => ({ ...prev, medalClass: e.target.value }))}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-xs focus:outline-none"
                          >
                            <option value="เหรียญลูกเสือสดุดี ชั้นที่ 3">เหรียญลูกเสือสดุดี ชั้นที่ 3 (สะสมความดีความชอบ 5 ปีขึ้นไป)</option>
                            <option value="เหรียญลูกเสือสดุดี ชั้นที่ 2">เหรียญลูกเสือสดุดี ชั้นที่ 2 (สะสมความดีความชอบ 10 ปีขึ้นไป)</option>
                            <option value="เหรียญลูกเสือสดุดี ชั้นที่ 1">เหรียญลูกเสือสดุดี ชั้นที่ 1 (อุทิศผลงานดีเด่นและช่วยงานอบรมวิทยากร)</option>
                          </select>
                        </div>

                        {/* Checklist */}
                        <div className="bg-slate-50 p-4 rounded-xl space-y-2.5 border border-slate-100 text-xs font-semibold text-slate-600">
                          <span className="font-extrabold text-[9px] uppercase tracking-wider text-slate-400 block mb-1">ประเมินคุณสมบัติเบื้องต้นตามระเบียบ</span>
                          <label className="flex items-start gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={medalInputs.checkService}
                              onChange={(e) => setMedalInputs(prev => ({ ...prev, checkService: e.target.checked }))}
                              className="accent-yellow-400 mt-0.5 shrink-0"
                            />
                            <span>ปฏิบัติหน้าที่ผู้บังคับบัญชาลูกเสือติดต่อกันไม่น้อยกว่าเกณฑ์สะสมราชการ (มี ล.ท. ๑๓ ครบถ้วน)</span>
                          </label>
                          <label className="flex items-start gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={medalInputs.checkInvolvement}
                              onChange={(e) => setMedalInputs(prev => ({ ...prev, checkInvolvement: e.target.checked }))}
                              className="accent-yellow-400 mt-0.5 shrink-0"
                            />
                            <span>มีประวัติการช่วยดำเนินงานฝึกอบรมวิทยากรลูกเสือของค่ายเขตพื้นที่สม่ำเสมอ</span>
                          </label>
                          <label className="flex items-start gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={medalInputs.checkScoutMind}
                              onChange={(e) => setMedalInputs(prev => ({ ...prev, checkScoutMind: e.target.checked }))}
                              className="accent-yellow-400 mt-0.5 shrink-0"
                            />
                            <span>สนับสนุนส่งเสริมสมาชิกลูกเสือในโรงเรียนเข้าร่วมวิชาพิเศษลูกเสือโลกอย่างสม่ำเสมอ</span>
                          </label>
                        </div>

                        <div>
                          <label className="block text-xs text-slate-500 mb-1">สรุปประมวลผลงานดีเด่นเด่นชัดที่อุทิศ (พิมพ์สั้น)</label>
                          <textarea
                            rows="3"
                            value={medalInputs.achievements}
                            onChange={(e) => setMedalInputs(prev => ({ ...prev, achievements: e.target.value }))}
                            placeholder="ระบุผลงานเด่นชัด เช่น การนำลูกเสือได้รางวัลระดับชาติ การจัดตั้งโครงการค่ายจิตอาสา..."
                            className="w-full border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-yellow-400"
                            required
                          />
                        </div>

                        {/* Portfolio uploader */}
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">แนบไฟล์ประวัติแฟ้มผลงานประกอบการพิจารณา (PDF เท่านั้น)</label>
                          <div className="border border-dashed border-slate-200 hover:border-amber-400 rounded-xl p-4 bg-slate-50 text-center cursor-pointer relative text-xs">
                            <input
                              type="file"
                              accept="application/pdf"
                              onChange={(e) => handleFileChange(e, 'portfolio')}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            <div className="flex items-center justify-center gap-2">
                              <Upload size={14} className="text-slate-400" />
                              <span className="font-bold text-slate-700">อัปโหลด PDF แฟ้มผลงานสะสม (ล.ท. ๑๓)</span>
                            </div>
                          </div>
                          {medalInputs.portfolioPreview && (
                            <div className="bg-emerald-50 border border-emerald-200 p-2 rounded-xl mt-2 flex items-center justify-between text-xs">
                              <span className="text-emerald-800 font-bold truncate max-w-[200px]">{medalInputs.portfolioName}</span>
                              <button
                                type="button"
                                onClick={() => setMedalInputs(prev => ({ ...prev, portfolioPreview: null, portfolioName: '' }))}
                                className="text-rose-500 hover:bg-rose-100 rounded p-0.5"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          )}
                        </div>

                        <button
                          type="submit"
                          className="w-full py-3 bg-slate-950 hover:bg-yellow-400 hover:text-slate-950 text-yellow-400 font-extrabold rounded-xl text-xs transition-all shadow-md cursor-pointer"
                        >
                          ยื่นขอเสนอพระราชทานเหรียญลูกเสือสดุดี
                        </button>
                      </form>

                      {/* Display Medal status tracking */}
                      {medalApps.filter(m => m.userName === user.name).length > 0 && (
                        <div className="mt-6 border-t border-slate-100 pt-4 space-y-3">
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">ประวัติการยื่นเสนอเหรียญลูกเสือ</h4>
                          {medalApps.filter(m => m.userName === user.name).map(m => (
                            <div key={m.id} className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs font-semibold flex justify-between items-center">
                              <div>
                                <p className="text-slate-800 font-bold">{m.medalClass}</p>
                                <p className="text-[10px] text-slate-400 mt-0.5">สถานะวูดแบดจ์ยื่นเสนอ: {m.woodbadgeStatus}</p>
                              </div>
                              <div>
                                {m.status === 'approved' ? (
                                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px]">อนุมัติเสนอสัญญาลักษณ์แล้ว</span>
                                ) : m.status === 'rejected' ? (
                                  <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px]">เอกสารชำรุดส่งกลับ</span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px]">รอตรวจประวัติ</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}


              {/* VIEW: AREA OFFICIAL REVIEW CONSOLE (ADMIN) */}
              {activeTab === 'admin' && user.role === 'admin' && (
                <div className="space-y-6">
                  {/* Admin stats */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-slate-950 text-white p-6 rounded-2xl shadow-md border border-slate-800 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">เงินสะสมนำส่ง สพม.กท 1</p>
                        <h3 className="text-3xl font-extrabold text-yellow-400 mt-1">฿{appStats.totalBudget.toLocaleString('en-US')}</h3>
                      </div>
                      <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-yellow-400">
                        <Wallet size={24} />
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">ใบคำร้องรอตรวจสอบรวม</p>
                        <h3 className="text-3xl font-extrabold text-amber-600 mt-1">
                          {submissions.filter(s => s.status === 'submitted' || s.status === 'reviewing').length + 
                           registrations.filter(r => r.status === 'pending_verify').length + 
                           medalApps.filter(m => m.status === 'submitted').length} รายการ
                        </h3>
                      </div>
                      <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                        <Clock size={24} />
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">ใบคำร้องอนุมัติสำเร็จ</p>
                        <h3 className="text-3xl font-extrabold text-emerald-600 mt-1">
                          {submissions.filter(s => s.status === 'approved').length + 
                           registrations.filter(r => r.status === 'completed').length + 
                           medalApps.filter(m => m.status === 'approved').length} ฉบับ
                        </h3>
                      </div>
                      <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                        <CheckCircle2 size={24} />
                      </div>
                    </div>
                  </div>

                  {/* Sub-tabs menu for Admin */}
                  <div className="flex border-b border-slate-200 select-none">
                    <button
                      onClick={() => setAdminSubTab('documents')}
                      className={`py-3 px-6 text-sm font-extrabold border-b-2 transition-all ${
                        adminSubTab === 'documents'
                          ? 'border-yellow-400 text-slate-950'
                          : 'border-transparent text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      คำร้องเอกสารคำขอ ({submissions.filter(s => s.status === 'submitted' || s.status === 'reviewing').length})
                    </button>
                    <button
                      onClick={() => setAdminSubTab('registrations')}
                      className={`py-3 px-6 text-sm font-extrabold border-b-2 transition-all ${
                        adminSubTab === 'registrations'
                          ? 'border-yellow-400 text-slate-950'
                          : 'border-transparent text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      ตรวจสลิปค่าสมัครอบรม ({registrations.filter(r => r.status === 'pending_verify').length})
                    </button>
                    <button
                      onClick={() => setAdminSubTab('group_setup')}
                      className={`py-3 px-6 text-sm font-extrabold border-b-2 transition-all ${
                        adminSubTab === 'group_setup'
                          ? 'border-yellow-400 text-slate-950'
                          : 'border-transparent text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      ตั้งกลุ่ม/กอง ({groupRequests.filter(g => g.status === 'pending_sesao1').length})
                    </button>
                    <button
                      onClick={() => setAdminSubTab('medals')}
                      className={`py-3 px-6 text-sm font-extrabold border-b-2 transition-all ${
                        adminSubTab === 'medals'
                          ? 'border-yellow-400 text-slate-950'
                          : 'border-transparent text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      เสนอขอเหรียญสดุดี ({medalApps.filter(m => m.status === 'submitted').length})
                    </button>
                    <button
                      onClick={() => setAdminSubTab('master_data')}
                      className={`py-3 px-6 text-sm font-extrabold border-b-2 transition-all ${
                        adminSubTab === 'master_data'
                          ? 'border-yellow-400 text-slate-950'
                          : 'border-transparent text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      จัดการข้อมูลหลัก
                    </button>
                    <button
                      onClick={() => setAdminSubTab('users')}
                      className={`py-3 px-6 text-sm font-extrabold border-b-2 transition-all ${
                        adminSubTab === 'users'
                          ? 'border-yellow-400 text-slate-950'
                          : 'border-transparent text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      จัดการข้อมูลผู้ใช้งาน
                    </button>
                  </div>

                  {/* Table List depending on subtab */}
                  <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                    {adminSubTab === 'documents' && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200">
                              <th className="py-4 px-6">โรงเรียน</th>
                              <th className="py-4 px-6">ประเภทคำร้อง</th>
                              <th className="py-4 px-6">เลขอ้างอิง</th>
                              <th className="py-4 px-6">วันที่ส่ง</th>
                              <th className="py-4 px-6">สถานะ</th>
                              <th className="py-4 px-6 text-right">ดำเนินการ</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {filteredSubmissions.map((doc) => (
                              <tr key={doc.id} className="hover:bg-slate-50/50 transition-colors text-sm">
                                <td className="py-4 px-6">
                                  <div className="font-extrabold text-slate-900">{doc.schoolName}</div>
                                  <div className="text-[10px] text-slate-400 font-bold">ผู้ส่ง: {doc.senderName} • {doc.senderPhone}</div>
                                </td>
                                <td className="py-4 px-6 font-bold text-slate-700">{doc.typeName}</td>
                                <td className="py-4 px-6 font-mono text-xs">{doc.trackingNo}</td>
                                <td className="py-4 px-6 text-slate-500 text-xs">
                                  {new Date(doc.submittedAt).toLocaleDateString('th-TH')}
                                </td>
                                <td className="py-4 px-6">
                                  {doc.status === 'approved' && (
                                    <span className="px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[10px]">อนุมัติแล้ว</span>
                                  )}
                                  {doc.status === 'submitted' && (
                                    <span className="px-2.5 py-0.5 rounded bg-blue-50 text-blue-800 text-[10px]">ส่งเข้าใหม่</span>
                                  )}
                                  {doc.status === 'reviewing' && (
                                    <span className="px-2.5 py-0.5 rounded bg-amber-50 text-amber-800 text-[10px]">กำลังตรวจ</span>
                                  )}
                                  {doc.status === 'rejected' && (
                                    <span className="px-2.5 py-0.5 rounded bg-rose-50 text-rose-800 text-[10px]">ส่งกลับแก้ไข</span>
                                  )}
                                </td>
                                <td className="py-4 px-6 text-right">
                                  <button
                                    onClick={() => setReviewItem(doc)}
                                    className="px-3 py-1.5 bg-slate-900 hover:bg-yellow-400 hover:text-slate-950 text-yellow-400 font-extrabold rounded-lg text-xs transition-all cursor-pointer"
                                  >
                                    ตรวจสอบ
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {adminSubTab === 'group_setup' && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200">
                              <th className="py-4 px-6">โรงเรียน</th>
                              <th className="py-4 px-6">วันที่ส่งคำร้อง</th>
                              <th className="py-4 px-6">รายละเอียดคำขอ</th>
                              <th className="py-4 px-6">สถานะ</th>
                              <th className="py-4 px-6 text-right">ดำเนินการ</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {groupRequests.map((req) => (
                              <React.Fragment key={req.id}>
                                <tr className="hover:bg-slate-50/50 transition-colors text-sm">
                                  <td className="py-4 px-6">
                                    <div className="font-extrabold text-slate-900">{req.schoolName}</div>
                                  </td>
                                  <td className="py-4 px-6 text-slate-500 text-xs">
                                    {new Date(req.requestDate).toLocaleDateString('th-TH')}
                                  </td>
                                  <td className="py-4 px-6 text-xs text-slate-600">
                                    {req.requestGroup ? 'ขอตั้งกลุ่ม 1 กลุ่ม, ' : ''}
                                    ขอตั้งกอง {req.unitsRequest?.length || 0} กอง, 
                                    ผู้บังคับบัญชา {req.commanders?.length || 0} คน
                                    <button 
                                      onClick={() => setExpandedAdminReqId(expandedAdminReqId === req.id ? null : req.id)}
                                      className="ml-2 text-blue-600 hover:underline inline-flex items-center gap-1"
                                    >
                                      <Eye size={12}/> ดูรายชื่อ
                                    </button>
                                  </td>
                                  <td className="py-4 px-6">
                                    {req.status === 'pending_sesao1' && (
                                      <span className="px-2.5 py-0.5 rounded bg-amber-50 text-amber-800 text-[10px] font-bold">รอตรวจสอบ</span>
                                    )}
                                    {req.status === 'approved_by_sesao1' && (
                                      <span className="px-2.5 py-0.5 rounded bg-blue-50 text-blue-800 text-[10px] font-bold">พิมพ์หนังสือนำส่งแล้ว</span>
                                    )}
                                  </td>
                                  <td className="py-4 px-6 text-right">
                                    <button 
                                      onClick={() => {
                                        generateAdminCoverLetterDocx(req);
                                        const updated = groupRequests.map(g => g.id === req.id ? {...g, status: 'approved_by_sesao1'} : g);
                                        setGroupRequests(updated);
                                        saveGroupRequests(updated);
                                      }}
                                      className="text-white hover:bg-emerald-700 text-xs font-bold px-3 py-1.5 bg-emerald-600 rounded transition-colors shadow-sm flex items-center justify-center gap-1 w-full sm:w-auto sm:ml-auto"
                                    >
                                      <Printer size={14} /> อนุมัติ & พิมพ์หนังสือนำส่ง
                                    </button>
                                  </td>
                                </tr>
                                {expandedAdminReqId === req.id && (
                                  <tr className="bg-slate-50 border-b border-slate-200">
                                    <td colSpan="5" className="py-4 px-6">
                                      <div className="text-xs text-slate-700 mb-2 font-bold">รายชื่อผู้บังคับบัญชาที่เสนอแต่งตั้ง:</div>
                                      <table className="min-w-full bg-white border border-slate-200 rounded-lg text-xs overflow-hidden">
                                        <thead className="bg-slate-100">
                                          <tr>
                                            <th className="py-2 px-3 border-b border-slate-200">ลำดับ</th>
                                            <th className="py-2 px-3 border-b border-slate-200">ชื่อ-สกุล</th>
                                            <th className="py-2 px-3 border-b border-slate-200">เลข ปชช.</th>
                                            <th className="py-2 px-3 border-b border-slate-200">ตำแหน่ง</th>
                                            <th className="py-2 px-3 border-b border-slate-200">คุณวุฒิ</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {(req.commanders || []).map((cmd, idx) => (
                                            <tr key={idx} className="border-b border-slate-100">
                                              <td className="py-2 px-3">{idx + 1}</td>
                                              <td className="py-2 px-3">{cmd.name}</td>
                                              <td className="py-2 px-3">{cmd.citizenId || '-'}</td>
                                              <td className="py-2 px-3 text-emerald-600 font-bold">{cmd.position}</td>
                                              <td className="py-2 px-3">{cmd.scoutQualifications || '-'}</td>
                                            </tr>
                                          ))}
                                          {(!req.commanders || req.commanders.length === 0) && (
                                            <tr>
                                              <td colSpan="5" className="py-2 px-3 text-center text-slate-400">ไม่มีรายชื่อ</td>
                                            </tr>
                                          )}
                                        </tbody>
                                      </table>
                                      
                                      {['pending_sesao1', 'approved_by_sesao1'].includes(req.status) && (
                                        <div className="mt-4 bg-red-50/50 p-3 rounded-lg border border-red-100">
                                          <div className="text-xs text-red-800 font-bold mb-2 flex items-center gap-1">
                                            <AlertTriangle size={12} /> แจ้งให้แก้ไข / ตีกลับคำขอ:
                                          </div>
                                          <div className="flex gap-2 items-stretch">
                                            <textarea 
                                              placeholder="ระบุข้อความหรือเหตุผลที่ต้องการให้โรงเรียนนำไปแก้ไข..." 
                                              className="text-xs p-2 rounded border border-red-200 w-full focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400 min-h-[60px]"
                                              value={adminRejectComments[req.id] || ''}
                                              onChange={(e) => setAdminRejectComments({...adminRejectComments, [req.id]: e.target.value})}
                                            />
                                            <button 
                                              onClick={() => {
                                                if (!adminRejectComments[req.id]?.trim()) {
                                                  alert('กรุณาระบุเหตุผลในการส่งกลับไปแก้ไข');
                                                  return;
                                                }
                                                const updated = groupRequests.map(g => g.id === req.id ? {
                                                  ...g, 
                                                  status: 'draft', 
                                                  adminComment: adminRejectComments[req.id].trim()
                                                } : g);
                                                setGroupRequests(updated);
                                                saveGroupRequests(updated);
                                                setExpandedAdminReqId(null);
                                                alert('ส่งคำขอกลับไปให้โรงเรียนแก้ไขเรียบร้อยแล้ว');
                                              }}
                                              className="bg-red-500 hover:bg-red-600 text-white font-bold text-xs py-2 px-4 rounded whitespace-nowrap transition-colors flex items-center justify-center flex-col gap-1"
                                            >
                                              <X size={16} />
                                              <span>ส่งกลับไปแก้ไข</span>
                                            </button>
                                          </div>
                                        </div>
                                      )}
                                    </td>
                                  </tr>
                                )}
                              </React.Fragment>
                            ))}
                            {groupRequests.length === 0 && (
                              <tr>
                                <td colSpan="5" className="py-12 text-center text-slate-400 text-sm">ไม่มีคำร้องในหมวดหมู่นี้</td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {adminSubTab === 'registrations' && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200">
                              <th className="py-4 px-6">ชื่อคุณครู</th>
                              <th className="py-4 px-6">โรงเรียน</th>
                              <th className="py-4 px-6">หลักสูตรอบรม</th>
                              <th className="py-4 px-6">ค่าสมัคร</th>
                              <th className="py-4 px-6">สถานะการชำระ</th>
                              <th className="py-4 px-6 text-right">ดำเนินการ</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {registrations.map((reg) => (
                              <tr key={reg.id} className="hover:bg-slate-50/50 transition-colors text-sm">
                                <td className="py-4 px-6 font-extrabold text-slate-900">{reg.userName}</td>
                                <td className="py-4 px-6 text-slate-700 font-semibold">{reg.schoolName}</td>
                                <td className="py-4 px-6 font-bold text-amber-700">{reg.courseCode}: {reg.courseName}</td>
                                <td className="py-4 px-6 font-bold">฿{reg.fee.toLocaleString('en-US')}</td>
                                <td className="py-4 px-6 text-xs">
                                  {reg.status === 'completed' ? (
                                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold">ยืนยันเงินแล้ว</span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-bold">รอตรวจโอนสลิป</span>
                                  )}
                                </td>
                                <td className="py-4 px-6 text-right">
                                  <button
                                    onClick={() => setReviewRegItem(reg)}
                                    className="px-3 py-1.5 bg-slate-900 hover:bg-yellow-400 hover:text-slate-950 text-yellow-400 font-extrabold rounded-lg text-xs transition-all cursor-pointer"
                                  >
                                    ตรวจสลิป
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {adminSubTab === 'medals' && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200">
                              <th className="py-4 px-6">คุณครูผู้รับเสนอ</th>
                              <th className="py-4 px-6">โรงเรียน</th>
                              <th className="py-4 px-6">ชั้นเหรียญขอเสนอ</th>
                              <th className="py-4 px-6">คุณวุฒิ Wood Badge</th>
                              <th className="py-4 px-6">สถานะตรวจสิทธิ์</th>
                              <th className="py-4 px-6 text-right">การประเมิน</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {medalApps.map((med) => (
                              <tr key={med.id} className="hover:bg-slate-50/50 transition-colors text-sm">
                                <td className="py-4 px-6 font-extrabold text-slate-900">{med.userName}</td>
                                <td className="py-4 px-6 text-slate-700 font-semibold">{med.schoolName}</td>
                                <td className="py-4 px-6 font-bold text-yellow-600">{med.medalClass}</td>
                                <td className="py-4 px-6 font-mono text-xs">{med.woodbadgeStatus}</td>
                                <td className="py-4 px-6 text-xs">
                                  {med.status === 'approved' && (
                                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800">อนุมัติเสนอเหรียญแล้ว</span>
                                  )}
                                  {med.status === 'submitted' && (
                                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800">เสนอชื่อเข้ามา</span>
                                  )}
                                  {med.status === 'rejected' && (
                                    <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-800">เอกสารชำรุดตีกลับ</span>
                                  )}
                                </td>
                                <td className="py-4 px-6 text-right">
                                  <button
                                    onClick={() => setReviewMedalItem(med)}
                                    className="px-3 py-1.5 bg-slate-900 hover:bg-yellow-400 hover:text-slate-950 text-yellow-400 font-extrabold rounded-lg text-xs transition-all cursor-pointer"
                                  >
                                    ตรวจงานผลงาน
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {adminSubTab === 'master_data' && (
                      <div className="p-6 bg-slate-50/50 space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                          
                          {/* 1. Manage Schools Card */}
                          <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col space-y-4">
                            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                              <div className="p-2 bg-yellow-50 text-yellow-600 rounded-lg">
                                <School size={20} />
                              </div>
                              <div>
                                <h4 className="font-extrabold text-slate-800 text-sm">จัดการข้อมูลโรงเรียน</h4>
                                <p className="text-[10px] text-slate-400 font-bold">มีโรงเรียนในระบบ {schools.length} โรงเรียน</p>
                              </div>
                            </div>
                            
                            {/* Add School Form */}
                            <form onSubmit={handleAddSchool} className="space-y-3 bg-slate-50/60 p-3.5 rounded-xl border border-slate-200/40">
                              <p className="text-xs font-bold text-slate-700">➕ เพิ่มโรงเรียนใหม่</p>
                              <div>
                                <label className="block text-[10px] font-bold text-slate-500 mb-1">ชื่อโรงเรียน</label>
                                <input
                                  type="text"
                                  placeholder="เช่น โรงเรียนพญาไทพิทยา"
                                  value={newSchoolName}
                                  onChange={(e) => setNewSchoolName(e.target.value)}
                                  className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-semibold"
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-500 mb-1">รหัสโรงเรียน (8 หลัก)</label>
                                  <input
                                    type="text"
                                    maxLength={8}
                                    placeholder="101001xx"
                                    value={newSchoolCode}
                                    onChange={(e) => setNewSchoolCode(e.target.value)}
                                    className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-semibold font-mono"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-500 mb-1">เขต/อำเภอ</label>
                                  <select
                                    value={newSchoolDistrict}
                                    onChange={(e) => setNewSchoolDistrict(e.target.value)}
                                    className="w-full text-xs px-2 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-bold"
                                  >
                                    <option value="พระนคร">พระนคร</option>
                                    <option value="ดุสิต">ดุสิต</option>
                                    <option value="ปทุมวัน">ปทุมวัน</option>
                                    <option value="พญาไท">พญาไท</option>
                                    <option value="บางซื่อ">บางซื่อ</option>
                                    <option value="บางกอกน้อย">บางกอกน้อย</option>
                                    <option value="ตลิ่งชัน">ตลิ่งชัน</option>
                                    <option value="ธนบุรี">ธนบุรี</option>
                                    <option value="บางขุนเทียน">บางขุนเทียน</option>
                                    <option value="ภาษีเจริญ">ภาษีเจริญ</option>
                                    <option value="หนองแขม">หนองแขม</option>
                                    <option value="ราษฎร์บูรณะ">ราษฎร์บูรณะ</option>
                                    <option value="บางพลัด">บางพลัด</option>
                                    <option value="บางแค">บางแค</option>
                                    <option value="ราชเทวี">ราชเทวี</option>
                                    <option value="ป้อมปราบศัตรูพ่าย">ป้อมปราบศัตรูพ่าย</option>
                                    <option value="สัมพันธวงศ์">สัมพันธวงศ์</option>
                                  </select>
                                </div>
                              </div>
                              <button
                                type="submit"
                                className="w-full py-2 bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-extrabold rounded-lg text-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <Plus size={14} />
                                <span>เพิ่มข้อมูลโรงเรียน</span>
                              </button>
                            </form>

                            {/* School List */}
                            <div className="space-y-2 flex-1 flex flex-col min-h-0">
                              <div className="flex justify-between items-center">
                                <span className="text-xs font-bold text-slate-700">📋 รายชื่อโรงเรียน</span>
                                <div className="relative w-36">
                                  <input
                                    type="text"
                                    placeholder="ค้นหาชื่อ..."
                                    value={schoolSearchQuery}
                                    onChange={(e) => setSchoolSearchQuery(e.target.value)}
                                    className="w-full pl-6 pr-2 py-1 text-[11px] border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-yellow-400 font-semibold"
                                  />
                                  <Search className="absolute left-2 top-2 text-slate-400" size={10} />
                                </div>
                              </div>
                              
                              <div className="overflow-y-auto border border-slate-100 rounded-xl divide-y divide-slate-100 max-h-60 min-h-40 bg-white">
                                {schools
                                  .filter(s => s.name.toLowerCase().includes(schoolSearchQuery.toLowerCase()) || s.code.includes(schoolSearchQuery))
                                  .map((sch) => (
                                    <div key={sch.id} className="p-2.5 flex items-center justify-between text-xs hover:bg-slate-50/50 transition-colors">
                                      <div className="space-y-0.5 pr-2">
                                        <div className="font-extrabold text-slate-900">{sch.name}</div>
                                        <div className="text-[10px] text-slate-400 font-semibold font-mono">รหัส: {sch.code} • เขต {sch.district}</div>
                                      </div>
                                      <button
                                        onClick={() => handleDeleteSchool(sch.id)}
                                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                                        title="ลบโรงเรียน"
                                      >
                                        <Trash2 size={13} />
                                      </button>
                                    </div>
                                  ))}
                                {schools.filter(s => s.name.toLowerCase().includes(schoolSearchQuery.toLowerCase()) || s.code.includes(schoolSearchQuery)).length === 0 && (
                                  <div className="p-4 text-center text-slate-400 text-xs font-semibold">ไม่พบข้อมูลโรงเรียน</div>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* 2. Manage Agencies Card */}
                          <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col space-y-4">
                            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                              <div className="p-2 bg-yellow-50 text-yellow-600 rounded-lg">
                                <Building size={20} />
                              </div>
                              <div>
                                <h4 className="font-extrabold text-slate-800 text-sm">จัดการข้อมูลหน่วยงาน</h4>
                                <p className="text-[10px] text-slate-400 font-bold">มีหน่วยงานในระบบ {agencies.length} แห่ง</p>
                              </div>
                            </div>
                            
                            {/* Add Agency Form */}
                            <form onSubmit={handleAddAgency} className="space-y-3 bg-slate-50/60 p-3.5 rounded-xl border border-slate-200/40">
                              <p className="text-xs font-bold text-slate-700">➕ เพิ่มหน่วยงานใหม่</p>
                              <div>
                                <label className="block text-[10px] font-bold text-slate-500 mb-1">ชื่อหน่วยงาน</label>
                                <input
                                  type="text"
                                  placeholder="เช่น สำนักงานสภาลูกเสือไทย"
                                  value={newAgencyName}
                                  onChange={(e) => setNewAgencyName(e.target.value)}
                                  className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-semibold"
                                />
                              </div>
                              <button
                                type="submit"
                                className="w-full py-2 bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-extrabold rounded-lg text-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <Plus size={14} />
                                <span>เพิ่มข้อมูลหน่วยงาน</span>
                              </button>
                            </form>

                            {/* Agency List */}
                            <div className="space-y-2 flex-1 flex flex-col min-h-0">
                              <span className="text-xs font-bold text-slate-700">📋 รายชื่อหน่วยงานทั้งหมด</span>
                              
                              <div className="overflow-y-auto border border-slate-100 rounded-xl divide-y divide-slate-100 max-h-60 min-h-40 bg-white">
                                {agencies.map((agency, idx) => (
                                  <div key={idx} className="p-2.5 flex items-center justify-between text-xs hover:bg-slate-50/50 transition-colors">
                                    <div className="font-extrabold text-slate-900 pr-2 leading-relaxed">{agency}</div>
                                    <button
                                      onClick={() => handleDeleteAgency(agency)}
                                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer shrink-0"
                                      title="ลบหน่วยงาน"
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  </div>
                                ))}
                                {agencies.length === 0 && (
                                  <div className="p-4 text-center text-slate-400 text-xs font-semibold">ไม่มีข้อมูลหน่วยงาน</div>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* 3. Manage Positions Card */}
                          <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col space-y-4">
                            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                              <div className="p-2 bg-yellow-50 text-yellow-600 rounded-lg">
                                <Briefcase size={20} />
                              </div>
                              <div>
                                <h4 className="font-extrabold text-slate-800 text-sm">จัดการข้อมูลตำแหน่ง</h4>
                                <p className="text-[10px] text-slate-400 font-bold">มีตำแหน่งในระบบ {positions.length} ตำแหน่ง</p>
                              </div>
                            </div>
                            
                            {/* Add Position Form */}
                            <form onSubmit={handleAddPosition} className="space-y-3 bg-slate-50/60 p-3.5 rounded-xl border border-slate-200/40">
                              <p className="text-xs font-bold text-slate-700">➕ เพิ่มตำแหน่งใหม่</p>
                              <div>
                                <label className="block text-[10px] font-bold text-slate-500 mb-1">ชื่อตำแหน่ง</label>
                                <input
                                  type="text"
                                  placeholder="เช่น ผู้ช่วยผู้ตรวจการลูกเสือ"
                                  value={newPositionName}
                                  onChange={(e) => setNewPositionName(e.target.value)}
                                  className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-semibold"
                                />
                              </div>
                              <button
                                type="submit"
                                className="w-full py-2 bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-extrabold rounded-lg text-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <Plus size={14} />
                                <span>เพิ่มข้อมูลตำแหน่ง</span>
                              </button>
                            </form>

                            {/* Position List */}
                            <div className="space-y-2 flex-1 flex flex-col min-h-0">
                              <span className="text-xs font-bold text-slate-700">📋 รายชื่อตำแหน่งทั้งหมด</span>
                              
                              <div className="overflow-y-auto border border-slate-100 rounded-xl divide-y divide-slate-100 max-h-60 min-h-40 bg-white">
                                {positions.map((pos, idx) => (
                                  <div key={idx} className="p-2.5 flex items-center justify-between text-xs hover:bg-slate-50/50 transition-colors">
                                    <div className="font-extrabold text-slate-900 pr-2 leading-relaxed">{pos}</div>
                                    <button
                                      onClick={() => handleDeletePosition(pos)}
                                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer shrink-0"
                                      title="ลบตำแหน่ง"
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  </div>
                                ))}
                                {positions.length === 0 && (
                                  <div className="p-4 text-center text-slate-400 text-xs font-semibold">ไม่มีข้อมูลตำแหน่ง</div>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                            <div className="md:col-span-2">
                              <h5 className="font-bold text-slate-800 border-b border-slate-200 pb-2">ข้อมูลผู้นำส่งเงิน ของเขตพื้นที่ (สำหรับ สลช. 11.4)</h5>
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-slate-600 mb-1">ชื่อผู้นำส่ง สพม.</label>
                              <input
                                type="text"
                                value={docInputs.districtSenderName || ''}
                                onChange={(e) => setDocInputs(prev => ({ ...prev, districtSenderName: e.target.value }))}
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                placeholder="ผู้ส่งเงินของเขตพื้นที่"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-slate-600 mb-1">ตำแหน่งผู้นำส่ง สพม.</label>
                              <input
                                type="text"
                                value={docInputs.districtSenderPosition || ''}
                                onChange={(e) => setDocInputs(prev => ({ ...prev, districtSenderPosition: e.target.value }))}
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                                placeholder="ตำแหน่ง"
                              />
                            </div>
                          </div>

                        </div>

                        {/* Backup & Restore Section */}
                        <div className="bg-gradient-to-r from-slate-900 to-slate-950 text-white p-6 rounded-2xl border border-slate-800 shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
                          <div className="space-y-1.5 text-center md:text-left">
                            <h4 className="font-extrabold text-sm flex items-center justify-center md:justify-start gap-2 text-yellow-400">
                              <span>💾</span> ระบบสำรองและกู้คืนข้อมูลระบบ (Backup & Restore)
                            </h4>
                            <p className="text-xs text-slate-300 max-w-xl font-semibold leading-relaxed">
                              สำรองข้อมูลทั้งหมดในระบบจำลอง (เช่น ข้อมูลบัญชีผู้ใช้, คำร้องต่างๆ, และแบบฟอร์มเปล่า) ออกมาเป็นไฟล์ เพื่อเก็บไว้เป็นฐานข้อมูลหรือใช้กู้คืนในกรณีที่เบราว์เซอร์ล้างแคชหรือรันสลับ Port
                            </p>
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-3 shrink-0">
                            <button
                              onClick={handleExportBackup}
                              className="px-4 py-2.5 bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-extrabold rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-yellow-500/10"
                            >
                              <Download size={14} />
                              <span>สำรองข้อมูลระบบ (Export)</span>
                            </button>

                            <label className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 hover:border-slate-600 font-extrabold rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-md">
                              <Upload size={14} className="text-yellow-400" />
                              <span>กู้คืนข้อมูลระบบ (Import JSON)</span>
                              <input
                                type="file"
                                accept=".json"
                                onChange={handleImportBackup}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </div>

                      </div>
                    )}

                    {adminSubTab === 'users' && (
                      <div className="p-6 bg-slate-50/50 space-y-4">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                          <div>
                            <h4 className="font-extrabold text-slate-800 text-md">ข้อมูลผู้ใช้งานในระบบ (สพม.กท 1)</h4>
                            <p className="text-xs text-slate-400 font-semibold mt-0.5">ค้นหา ตรวจสอบข้อมูลผู้กำกับและบุคลากรทางการลูกเสือ พร้อมแก้ไขวิทยฐานะ</p>
                          </div>
                          
                          {/* Search bar */}
                          <div className="relative w-full md:w-80">
                            <input
                              type="text"
                              placeholder="ค้นหาด้วยชื่อ, อีเมล, เบอร์โทร หรือโรงเรียน..."
                              value={userSearchQuery}
                              onChange={(e) => setUserSearchQuery(e.target.value)}
                              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-yellow-400 font-semibold shadow-sm"
                            />
                            <Search className="absolute left-3 top-2.5 text-slate-400" size={14} />
                          </div>
                        </div>

                        {/* User Table Card */}
                        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                              <thead>
                                <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200">
                                  <th className="py-4 px-6">ชื่อผู้ใช้งาน</th>
                                  <th className="py-4 px-6">โรงเรียน/หน่วยงาน</th>
                                  <th className="py-4 px-6">ตำแหน่ง / วิทยฐานะ</th>
                                  <th className="py-4 px-6">อีเมล & เบอร์โทร</th>
                                  <th className="py-4 px-6">คุณวุฒิลูกเสือ</th>
                                  <th className="py-4 px-6 text-right">ดำเนินการ</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {registeredUsers
                                  .filter(u => 
                                    u.name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                                    u.email.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                                    u.phone.includes(userSearchQuery) ||
                                    u.schoolName.toLowerCase().includes(userSearchQuery.toLowerCase())
                                  )
                                  .map((u, idx) => {
                                    const credentials = getUserCredentials();
                                    const cred = credentials[u.name] || { beads: 'ไม่มีคุณวุฒิ', certNo: '-', approvedDate: '-' };
                                    
                                    return (
                                      <tr key={idx} className="hover:bg-slate-50/50 transition-colors text-xs font-semibold">
                                        <td className="py-4 px-6">
                                          <div className="flex items-center gap-1.5 flex-wrap">
                                            <span className="font-extrabold text-slate-900 text-sm">{u.name}</span>
                                            {u.role === 'admin' ? (
                                              <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 text-[9px] font-extrabold border border-rose-100/50">แอดมิน / เจ้าหน้าที่</span>
                                            ) : (
                                              <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 text-[9px] font-extrabold border border-amber-100/50">หน่วยงาน/บุคคล(ผู้ยื่นคำร้อง)</span>
                                            )}
                                          </div>
                                          <div className="text-[10px] text-slate-400 font-bold mt-0.5">ประเภท: {u.position === 'teacher' ? 'ครู' : u.position === 'executive' ? 'ผู้บริหาร' : 'บุคลากร'}</div>
                                        </td>
                                        <td className="py-4 px-6 text-slate-700 leading-relaxed max-w-[180px] truncate">{u.schoolName}</td>
                                        <td className="py-4 px-6">
                                          <div className="text-slate-800">{u.academicPosition || u.positionText}</div>
                                        </td>
                                        <td className="py-4 px-6 space-y-0.5 font-mono text-[10px] text-slate-600">
                                          <div>📧 {u.email}</div>
                                          <div>📞 {u.phone}</div>
                                        </td>
                                        <td className="py-4 px-6">
                                          <div className="font-extrabold text-slate-950 text-[13px]">{cred.beads}</div>
                                          {cred.certNo !== '-' && (
                                            <div className="text-[10px] text-amber-600 font-mono mt-0.5">{cred.certNo}</div>
                                          )}
                                          {cred.certificateFile && (
                                            <button
                                              onClick={() => {
                                                const link = document.createElement('a');
                                                link.href = cred.certificateFile;
                                                link.download = cred.certificateFileName || 'woodbadge_certificate.pdf';
                                                document.body.appendChild(link);
                                                link.click();
                                                document.body.removeChild(link);
                                              }}
                                              className="mt-1 text-[9px] text-emerald-600 hover:text-emerald-700 font-extrabold flex items-center gap-0.5 cursor-pointer"
                                              title={`ดาวน์โหลด ${cred.certificateFileName}`}
                                            >
                                              <span>📄 ดาวน์โหลดวุฒิบัตร</span>
                                            </button>
                                          )}
                                        </td>
                                        <td className="py-4 px-6 text-right space-x-1 whitespace-nowrap">
                                          <button
                                            onClick={() => handleStartEditUser(u)}
                                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-yellow-400 hover:text-slate-950 text-slate-700 font-extrabold rounded-lg text-[10px] transition-all cursor-pointer inline-flex items-center gap-1 border border-slate-200/60"
                                          >
                                            แก้ไข
                                          </button>
                                          <button
                                            onClick={() => handleDeleteUser(u.name)}
                                            className="p-1.5 bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-all cursor-pointer inline-flex items-center"
                                            title="ลบผู้ใช้"
                                          >
                                            <Trash2 size={13} />
                                          </button>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                {registeredUsers.filter(u => 
                                  u.name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                                  u.email.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                                  u.phone.includes(userSearchQuery) ||
                                  u.schoolName.toLowerCase().includes(userSearchQuery.toLowerCase())
                                ).length === 0 && (
                                  <tr>
                                    <td colSpan="6" className="py-8 text-center text-slate-400 font-bold">ไม่พบข้อมูลผู้ใช้งานตามคำค้นหา</td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}


              {/* VIEW: RESOURCE HUB (DOCUMENT DOWNLOAD CENTER) */}
              {activeTab === 'resources' && (
                <div className="space-y-6">
                  <div className="bg-gradient-to-r from-yellow-500 to-amber-500 p-6 rounded-2xl text-slate-950 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative overflow-hidden shadow-md">
                    <div className="space-y-1 relative z-10">
                      <h4 className="font-extrabold text-lg flex items-center gap-2">
                        <span>⚜</span> ศูนย์ดาวน์โหลดแบบฟอร์มและระเบียบปฏิบัติ
                      </h4>
                      <p className="text-xs text-slate-800 font-semibold">
                        หน้ารวมเอกสารอ้างอิงและแบบฟอร์มเปล่ามาตรฐานในการยื่นคำร้อง
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto items-center relative z-10">
                      <div className="relative w-full sm:w-64 shrink-0">
                        <input
                          type="text"
                          placeholder="พิมพ์ค้นหาแบบฟอร์ม (เช่น สลช.1)..."
                          value={formSearch}
                          onChange={(e) => setFormSearch(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 text-xs bg-white/90 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-500 focus:outline-none focus:bg-white font-semibold"
                        />
                        <Search className="absolute left-3 top-2.5 text-slate-500" size={14} />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {Object.values(DOCUMENT_CENTER_FILES).map((category, idx) => {
                      // Apply search filter
                      const filteredCatFiles = category.files.filter(f => 
                        f.name.toLowerCase().includes(formSearch.toLowerCase()) || 
                        (f.filename && f.filename.toLowerCase().includes(formSearch.toLowerCase()))
                      );

                      if (filteredCatFiles.length === 0) return null;

                      return (
                        <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                          <h4 className="text-slate-900 font-bold text-sm flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
                            <span>{category.icon}</span> {category.title}
                          </h4>
                          <ul className="space-y-3">
                            {filteredCatFiles.map((file, fIdx) => (
                              <li key={fIdx}>
                                <a 
                                  href={`/downloads/forms/${encodeURIComponent(file.filename)}`} 
                                  download 
                                  className="group flex flex-col bg-slate-50 hover:bg-slate-100 border border-slate-100 hover:border-slate-300 rounded-xl p-3 transition-all"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <span className="text-xs font-semibold text-slate-700 group-hover:text-slate-900 transition-colors leading-relaxed">
                                      {file.name}
                                    </span>
                                    <div className="shrink-0 p-1.5 bg-white group-hover:bg-yellow-400 group-hover:text-slate-900 text-slate-400 border border-slate-200 group-hover:border-yellow-400 rounded-lg transition-colors">
                                      <Download size={12} />
                                    </div>
                                  </div>
                                  <div className="mt-2 flex items-center gap-2 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                                    <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded">{file.format}</span>
                                    <span>{file.size}</span>
                                  </div>
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>

                  {Object.values(DOCUMENT_CENTER_FILES).every(category => 
                    category.files.filter(f => f.name.toLowerCase().includes(formSearch.toLowerCase())).length === 0
                  ) && (
                    <div className="col-span-full py-12 text-center text-slate-400 font-semibold bg-white rounded-2xl border border-slate-200 border-dashed">
                      ไม่พบแบบฟอร์มเอกสารตรงตามคำค้นหา &quot;{formSearch}&quot;
                    </div>
                  )}

                </div>
              )}

            </div>
          </main>

          
          {/* MODALS */}

          {/* 3.0 STANDARD FORM EDITING/ADDING MODAL (ADMIN ONLY) */}
          {showFormModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
              <form onSubmit={handleSaveForm} className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col animate-in fade-in duration-200">
                <div className="bg-slate-950 text-white p-5 flex justify-between items-center">
                  <div>
                    <h3 className="font-extrabold text-sm text-yellow-400 uppercase">
                      {editingForm ? '✏️ แก้ไขแบบฟอร์มเอกสาร' : '➕ เพิ่มแบบฟอร์มเอกสารใหม่'}
                    </h3>
                    <p className="text-[10px] text-slate-400 mt-0.5 font-bold">จัดการเอกสารแหล่งดาวน์โหลด สพม.กท 1</p>
                  </div>
                  <button
                    type="button"
                    onClick={resetFormModal}
                    className="p-1.5 text-slate-400 hover:text-white rounded-lg cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="p-6 space-y-4 text-xs font-semibold overflow-y-auto max-h-[70vh]">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-700 mb-1">รหัสแบบฟอร์ม *</label>
                      <input
                        type="text"
                        required
                        value={formCode}
                        onChange={(e) => setFormCode(e.target.value)}
                        placeholder="เช่น สลช.1, ศบ.4"
                        className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 mb-1">รูปแบบไฟล์ (Format)</label>
                      <select
                        value={formFormat}
                        onChange={(e) => setFormFormat(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                      >
                        <option value="PDF">PDF (Portable Document Format)</option>
                        <option value="DOCX">DOCX (Microsoft Word)</option>
                        <option value="XLSX">XLSX (Microsoft Excel)</option>
                        <option value="ZIP">ZIP (Compressed Archive)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1">ชื่อแบบฟอร์มเอกสาร *</label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="เช่น ใบสมัครเข้าเป็นสมาชิกกองลูกเสือวิสามัญ"
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1">คำอธิบายรายละเอียดแบบฟอร์ม *</label>
                    <textarea
                      required
                      rows={2}
                      value={formDesc}
                      onChange={(e) => setFormDesc(e.target.value)}
                      placeholder="อธิบายสรุปเกี่ยวกับการใช้งานแบบฟอร์มนี้ เช่น ใช้ยื่นจัดตั้งกองลูกเสือประจำปีการศึกษา"
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-700 mb-1">ขนาดไฟล์ (เช่น 1.5 MB)</label>
                      <input
                        type="text"
                        value={formSize}
                        onChange={(e) => setFormSize(e.target.value)}
                        placeholder="ระบบจะระบุขนาดอัตโนมัติเมื่อเลือกไฟล์"
                        className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 mb-1">อัปโหลดไฟล์จริง (PDF, Word, etc.)</label>
                      <div className="relative">
                        <input
                          type="file"
                          onChange={handleFormFileChange}
                          className="hidden"
                          id="admin-form-upload"
                        />
                        <label
                          htmlFor="admin-form-upload"
                          className="w-full border-2 border-dashed border-slate-200 hover:border-amber-400 rounded-xl p-3 bg-slate-50 flex flex-col items-center justify-center cursor-pointer text-slate-500 hover:text-slate-700 transition-colors"
                        >
                          <Upload size={16} className="text-amber-500 mb-1" />
                          <span className="text-[10px] font-extrabold max-w-[150px] truncate">
                            {formFileName ? formFileName : 'เลือกไฟล์อัปโหลด'}
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>

                  {formFileData && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-2 text-emerald-850">
                      <span className="text-emerald-500 font-extrabold">✓</span>
                      <span>อัปโหลดไฟล์แนบสำเร็จ (ขนาด: {formSize})</span>
                    </div>
                  )}
                </div>

                <div className="bg-slate-50 p-4 border-t border-slate-100 flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={resetFormModal}
                    className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-750 font-extrabold rounded-xl transition-all cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-extrabold rounded-xl shadow-md transition-all cursor-pointer"
                  >
                    {editingForm ? 'บันทึกการแก้ไข' : 'บันทึกแบบฟอร์ม'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* 3.1 ENROLLMENT MOCK PAYMENT MODAL (SCHOOL USER) */}
          {selectedCourse && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
              <form onSubmit={handleEnrollSubmit} className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col">
                <div className="bg-slate-950 text-white p-6 flex justify-between items-center">
                  <div>
                    <h3 className="font-extrabold text-sm text-yellow-400 uppercase">ใบสมัครฝึกอบรมผู้บังคับบัญชา</h3>
                    <h4 className="font-bold text-md mt-1">{selectedCourse.code}: {selectedCourse.name}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setSelectedCourse(null); setCourseSlipPreview(null); }}
                    className="p-1.5 text-slate-400 hover:text-white rounded-lg"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="p-6 space-y-4 text-xs font-semibold overflow-y-auto max-h-[70vh]">
                  <div className="bg-slate-50 border border-slate-100 p-3 rounded-lg space-y-2">
                    <p><strong>ค่าธรรมเนียมอบรม:</strong> ฿{selectedCourse.fee.toLocaleString('en-US')} บาท</p>
                    <p><strong>กำหนดการฝึกอบรม:</strong> {selectedCourse.dates}</p>
                    <p><strong>สถานที่:</strong> {selectedCourse.location}</p>
                  </div>

                  {/* Bank Account Details & QR */}
                  <div className="flex flex-col sm:flex-row gap-6 items-center justify-center p-5 border border-slate-200 rounded-xl bg-slate-50 text-center sm:text-left">
                    {/* <div className="p-2 border border-slate-200 rounded-xl bg-white shrink-0">
                      <QRCodeSVG value={coursePromptPayPayload} size={110} />
                    </div> */}
                    <div className="text-slate-700 font-medium w-full space-y-1">
                      <div className="bg-blue-600 text-white py-1 px-3 text-[10px] font-bold tracking-wide rounded-md inline-block mb-1">
                        <span>{BANK_INFO.bankName}</span>
                      </div>
                      <p className="font-bold text-slate-800 text-sm">{BANK_INFO.accountName}</p>
                      <p className="font-black text-blue-700 font-mono text-xl tracking-wider py-1">{BANK_INFO.accountNo}</p>
                      <div className="border-t border-slate-200 mt-2 pt-2">
                        <p className="font-extrabold text-slate-900 text-base">ยอดเงินสุทธิ: ฿{selectedCourse.fee.toLocaleString('en-US')}</p>
                      </div>
                    </div>
                  </div>

                  {/* Slip uploader */}
                  <div className="space-y-2">
                    <label className="block text-slate-700">อัปโหลดสลิปหลักฐานชำระเงินค่าสมัครอบรม</label>
                    <div className="border border-dashed border-slate-300 rounded-xl p-4 bg-slate-50 hover:bg-yellow-50/10 cursor-pointer relative text-center">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, 'course_slip')}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        required
                      />
                      <div className="flex items-center justify-center gap-2">
                        <Upload size={14} className="text-slate-400" />
                        <span>เลือกรูปหลักฐาน E-Slip</span>
                      </div>
                    </div>
                    {courseSlipPreview && (
                      <div className="bg-emerald-50 border border-emerald-200 p-2 rounded-lg flex items-center justify-between text-emerald-800">
                        <span className="font-bold truncate max-w-[200px]">{courseSlipName}</span>
                        <button type="button" onClick={() => setCourseSlipPreview(null)} className="text-rose-500">
                          <X size={12} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-slate-50 p-4 border-t border-slate-100 flex justify-end gap-2 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setSelectedCourse(null)}
                    className="py-2 px-4 text-slate-500"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    className="py-2.5 px-5 bg-slate-950 text-yellow-400 rounded-lg shadow-md hover:bg-slate-900"
                  >
                    ส่งใบยืนยันการชำระเงินสมัครเรียน
                  </button>
                </div>
              </form>
            </div>
          )}


          {/* 3.2 DETAILED REVIEWS BY ADMINS FOR DIFFERENT TABS */}
          {reviewItem && (
            <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/60 backdrop-blur-sm p-4">
              <div className={`bg-white w-full ${reviewItem.type === 'camp_permission' ? 'max-w-3xl' : 'max-w-2xl'} h-full max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-200`}>
                <div className="bg-slate-950 text-white p-6 flex justify-between items-center">
                  <div>
                    <h3 className="font-extrabold text-lg text-yellow-400">{reviewItem.schoolName}</h3>
                    <p className="text-xs text-slate-400 mt-1">รหัสเอกสารคำขอ {reviewItem.trackingNo} • ปีงบประมาณ {reviewItem.fiscalYear}</p>
                  </div>
                  <button
                    onClick={() => setReviewItem(null)}
                    className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all cursor-pointer"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">วงรอบความคืบหน้า</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                        reviewItem.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                        reviewItem.status === 'rejected' ? 'bg-rose-100 text-rose-800' :
                        reviewItem.status === 'reviewing' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {reviewItem.status === 'approved' ? 'อนุมัติเสร็จสมบูรณ์' :
                         reviewItem.status === 'rejected' ? 'ส่งคืนแก้ไข' :
                         reviewItem.status === 'reviewing' ? 'อยู่ระหว่างตรวจสอบสิทธิ์' : 'ยื่นเรื่องสำเร็จ'}
                      </span>
                      {reviewItem.verifiedBy && (
                        <span className="text-[10px] text-slate-400 font-semibold">
                          ตรวจโดย: {reviewItem.verifiedBy}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">เนื้อหาเอกสาร / รายละเอียดคำขอ</h4>
                      <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-3 text-xs text-slate-600 font-semibold">
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase">ประเภทเอกสารยื่นเรื่อง</p>
                          <p className="text-slate-900 font-extrabold text-sm mt-0.5">{reviewItem.typeName}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase">ชื่อผู้บริหารลงนาม</p>
                          <p className="text-slate-800 font-bold mt-0.5">{reviewItem.directorName}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase">คำชี้แจง / เหตุผลยื่นคำร้อง</p>
                          <p className="text-slate-800 leading-relaxed mt-0.5">{reviewItem.description || '-'}</p>
                        </div>
                        {reviewItem.type === 'fee_report' && (
                          <div className="border-t border-slate-200 pt-3 space-y-1 bg-amber-500/5 p-2 rounded-lg">
                            <p className="text-[10px] font-bold text-amber-800 uppercase">สรุปงบคำนวณนำส่งค่าธรรมเนียม</p>
                            <p className="text-slate-700">ลูกเสือรวม: {reviewItem.scoutSamrong + reviewItem.scoutSamarn + reviewItem.scoutSamarnRunYai + reviewItem.scoutWisamarn} คน</p>
                            <p className="text-slate-700">ผบ. รายปี: {reviewItem.leadersAnnual} คน / ตลอดชีพ: {reviewItem.leadersLifetime} คน</p>
                            <p className="font-extrabold text-slate-900 text-sm mt-1">ยอดเงินนำส่งรวม: ฿{Number(reviewItem.netAmount || 0).toLocaleString('en-US')}</p>
                          </div>
                        )}
                        {reviewItem.type === 'camp_permission' && (
                          <div className="border-t border-slate-200 pt-3 space-y-2">
                            <p className="text-[10px] font-extrabold text-rose-800 uppercase flex items-center gap-1">
                              <span>🚨</span> การปฏิบัติตามเกณฑ์กฎเหล็กความปลอดภัย (6 ข้อ)
                            </p>
                            <div className="space-y-1.5 pl-1">
                              {[
                                { key: 'carRental', label: 'การเช่ารถ: จดทะเบียนป้ายเหลือง และห้ามใช้รถติดแก๊ส NGV/LPG' },
                                { key: 'inspection', label: 'ตรวจสภาพ: มีใบรับรองการตรวจสภาพไม่เกิน 30 วัน' },
                                { key: 'insurance', label: 'ประกันภัย: ทำประกันอุบัติเหตุให้นักเรียนและครูทุกคน' },
                                { key: 'noNightTravel', label: 'เวลาเดินทาง: ห้ามเดินทางในเวลากลางคืนเด็ดขาด' },
                                { key: 'driversLimit', label: 'พนักงานขับรถ: ขับเกิน 4 ชม. มีคนขับ 2 คนและพัก 30 นาที' },
                                { key: 'contingencyPlan', label: 'การเตรียมพร้อม: จัดทำแผนเผชิญเหตุและซักซ้อมก่อนเดินทาง' }
                              ].map((rule) => {
                                const isChecked = reviewItem.safetyRulesChecked?.[rule.key];
                                return (
                                  <div key={rule.key} className="flex items-start gap-1.5 text-[11px] leading-relaxed">
                                    {isChecked ? (
                                      <span className="text-emerald-600 shrink-0">✅</span>
                                    ) : (
                                      <span className="text-rose-500 shrink-0">❌</span>
                                    )}
                                    <span className={isChecked ? 'text-slate-700 font-semibold' : 'text-slate-400 line-through'}>
                                      {rule.label}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        {reviewItem.type === 'fee_report' 
                          ? 'ภาพหลักฐานการโอนสลิปเงิน' 
                          : reviewItem.type === 'camp_permission'
                            ? 'รายการเอกสารแนบขออนุญาต (ครบ 8 รายการ)'
                            : 'ไฟล์รายงานคำร้อง PDF'}
                      </h4>
                      <div className="border border-slate-200 rounded-xl bg-slate-50 p-4 flex flex-col items-center justify-center min-h-[220px]">
                        {reviewItem.type === 'camp_permission' ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                            {[
                              { key: 'project', label: '1. โครงการ' },
                              { key: 'order', label: '2. คำสั่ง' },
                              { key: 'consent', label: '3. หนังสือขออนุญาตผู้ปกครอง' },
                              { key: 'itinerary', label: '4. กำหนดการ' },
                              { key: 'students', label: '5. รายชื่อนักเรียน' },
                              { key: 'map', label: '6. แผนที่การเดินทาง' },
                              { key: 'contingency', label: '7. แผนเผชิญเหตุ' },
                              { key: 'insurance', label: '8. กรมธรรม์ประกันภัย' }
                            ].map((item) => {
                              const docFile = reviewItem.campDocs?.[item.key];
                              const hasFile = !!docFile?.preview;
                              return (
                                <div key={item.key} className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between gap-3">
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-slate-800">{item.label}</p>
                                    {hasFile ? (
                                      <p className="text-[10px] text-emerald-600 truncate mt-0.5" title={docFile.name}>
                                        ✅ {docFile.name}
                                      </p>
                                    ) : (
                                      <p className="text-[10px] text-rose-500 mt-0.5">❌ ไม่พบไฟล์แนบ</p>
                                    )}
                                  </div>
                                  {hasFile && (
                                    <a
                                      href={docFile.preview}
                                      download={docFile.name}
                                      className="shrink-0 px-2.5 py-1.5 bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-extrabold rounded-lg text-[10px] transition-all cursor-pointer shadow-sm"
                                    >
                                      ดาวน์โหลด
                                    </a>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : reviewItem.slipStoragePath ? (
                          reviewItem.slipStoragePath.startsWith('data:') ? (
                            reviewItem.type === 'fee_report' ? (
                              <img 
                                src={reviewItem.slipStoragePath} 
                                alt="E-Slip uploaded" 
                                className="max-h-[300px] object-contain rounded-lg shadow-sm"
                              />
                            ) : (
                              <div className="text-center space-y-3">
                                <div className="p-4 bg-white rounded-full text-emerald-600 inline-block shadow-sm">
                                  <FileCheck size={36} />
                                </div>
                                <div>
                                  <p className="text-xs font-bold text-slate-800">ยื่นไฟล์ PDF ขนาดใหญ่สำเร็จ</p>
                                  <p className="text-[10px] text-slate-400 mt-1">{reviewItem.fileName}</p>
                                </div>
                              </div>
                            )
                          ) : (
                            <div className="flex flex-col items-center gap-2 text-center text-slate-400 py-6">
                              <FileText size={48} className="text-slate-300" />
                              <div className="text-xs font-bold">ไฟล์เอกสาร Sandbox จำลอง</div>
                              <span className="text-[10px] text-slate-400">{reviewItem.fileName}</span>
                            </div>
                          )
                        ) : (
                          <span className="text-xs text-slate-400">ไม่มีไฟล์เอกสารอ้างอิงแนบมา</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl text-xs space-y-2 text-slate-500 font-semibold">
                    <h5 className="font-extrabold uppercase tracking-wider text-slate-400 text-[10px]">รายละเอียดบัญชีผู้ส่งยื่นประสานงาน</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>ชื่อผู้ยื่น: <span className="text-slate-800 font-bold">{reviewItem.senderName}</span></div>
                      <div>เบอร์โทรศัพท์: <span className="text-slate-800 font-bold">{reviewItem.senderPhone}</span></div>
                      <div>อีเมล: <span className="text-slate-800 font-bold">{reviewItem.senderEmail}</span></div>
                    </div>
                  </div>
                </div>

                <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-3">
                  {reviewItem.type === 'fee_report' && (
                    <button
                      onClick={() => downloadFormPDF(reviewItem)}
                      className="py-2.5 px-4 border border-slate-300 hover:border-slate-800 text-slate-700 hover:text-slate-900 bg-white font-bold rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Printer size={14} />
                      <span>พิมพ์ตาราง สลช.11</span>
                    </button>
                  )}

                  <div className="flex-1"></div>

                  {user?.role === 'admin' && reviewItem.status === 'submitted' && (
                    <button
                      onClick={() => handleStartReview(reviewItem.id)}
                      className="py-2.5 px-5 bg-slate-900 hover:bg-slate-800 text-yellow-400 font-extrabold rounded-xl text-xs transition-all shadow-sm cursor-pointer"
                    >
                      เริ่มดำเนินการตรวจสอบสิทธิ์
                    </button>
                  )}

                  {user?.role === 'admin' && reviewItem.status === 'reviewing' && (
                    <>
                      <button
                        onClick={() => { setRejectModalType('document'); setShowRejectModal(true); }}
                        className="py-2.5 px-4 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl text-xs border border-rose-200 cursor-pointer"
                      >
                        ส่งคืนเพื่อแก้ไขข้อมูล
                      </button>
                      
                      <button
                        onClick={() => handleApprove(reviewItem.id)}
                        className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 size={14} />
                        <span>อนุมัติคำขอสำเร็จ</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 3.3 REVIEW COURSE REGISTRATION PAYMENT (ADMIN) */}
          {reviewRegItem && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
              <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
                <div className="bg-slate-950 text-white p-5 flex justify-between items-center">
                  <h4 className="font-extrabold text-yellow-400 text-sm">ตรวจสอบความถูกต้องสลิปค่าสมัครอบรม</h4>
                  <button onClick={() => setReviewRegItem(null)} className="text-slate-400 hover:text-white">
                    <X size={18} />
                  </button>
                </div>
                <div className="p-6 space-y-4 text-xs font-semibold">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <p><strong>ชื่อคุณครูผู้สมัคร:</strong> {reviewRegItem.userName}</p>
                      <p><strong>สถาบันสังกัด:</strong> {reviewRegItem.schoolName}</p>
                      <p><strong>หลักสูตรที่เข้าอบรม:</strong> {reviewRegItem.courseName}</p>
                      <p className="text-sm font-extrabold text-amber-700"><strong>ยอดโอนสุทธิ:</strong> ฿{reviewRegItem.fee.toLocaleString('en-US')} บาท</p>
                    </div>
                    {/* Slip preview */}
                    <div className="border border-slate-200 rounded-lg p-2 bg-slate-50 flex items-center justify-center">
                      <img src={reviewRegItem.slipUrl} className="max-h-[160px] object-contain rounded" />
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2 text-xs font-bold">
                  <button onClick={() => setReviewRegItem(null)} className="py-2 px-4 text-slate-500">ปิด</button>
                  {reviewRegItem.status === 'pending_verify' && (
                    <button
                      onClick={() => handleApproveReg(reviewRegItem.id)}
                      className="py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-md"
                    >
                      อนุมัติการชำระเงินเรียบร้อย
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 3.4 REVIEW MEDAL APPLICATION ACHIEVEMENT (ADMIN) */}
          {reviewMedalItem && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
              <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
                <div className="bg-slate-950 text-white p-5 flex justify-between items-center">
                  <h4 className="font-extrabold text-yellow-400 text-sm">การพิจารณาเสนอชื่อพระราชทานเหรียญสดุดี</h4>
                  <button onClick={() => setReviewMedalItem(null)} className="text-slate-400 hover:text-white">
                    <X size={18} />
                  </button>
                </div>
                <div className="p-6 space-y-4 text-xs font-semibold overflow-y-auto max-h-[70vh]">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <p><strong>ครูผู้เสนอชื่อ:</strong> {reviewMedalItem.userName}</p>
                      <p><strong>สังกัดโรงเรียน:</strong> {reviewMedalItem.schoolName}</p>
                      <p><strong>คุณวุฒิ Wood Badge ปัจจุบัน:</strong> {reviewMedalItem.woodbadgeStatus}</p>
                      <p><strong>ชั้นเหรียญที่ขอเสนอ:</strong> {reviewMedalItem.medalClass}</p>
                      <p><strong>สรุปผลงาน:</strong> {reviewMedalItem.description}</p>
                    </div>
                    {/* Portfolio uploader */}
                    <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 flex flex-col items-center justify-center text-center">
                      <FileCheck size={32} className="text-slate-400" />
                      <p className="font-bold text-slate-800 mt-2">แฟ้มข้อมูลสะสมงาน</p>
                      <p className="text-[10px] text-slate-400 mt-1">{reviewMedalItem.portfolioName || 'portfolio.pdf'}</p>
                      <button
                        onClick={() => alert('เปิดดูแฟ้มงานสะสมตัวอย่าง PDF')}
                        className="py-1 px-3 border border-slate-300 bg-white hover:border-slate-800 rounded mt-3 text-[10px] font-bold"
                      >
                        เปิดดูแฟ้มผลงาน
                      </button>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2 text-xs font-bold">
                  {reviewMedalItem.status === 'submitted' && (
                    <>
                      <button
                        onClick={() => { setRejectModalType('medal'); setShowRejectModal(true); }}
                        className="py-2 px-4 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg"
                      >
                        ตีกลับแก้ไข
                      </button>
                      <button
                        onClick={() => handleApproveMedal(reviewMedalItem.id)}
                        className="py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-md"
                      >
                        อนุมัติเสนอสัญญาลักษณ์เหรียญ
                      </button>
                    </>
                  )}
                  {reviewMedalItem.status !== 'submitted' && (
                    <button onClick={() => setReviewMedalItem(null)} className="py-2 px-4 bg-slate-200 rounded-lg text-slate-700">ปิด</button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ADMIN: REJECTION MODAL */}
          {showRejectModal && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4">
              <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 border border-slate-100 space-y-4">
                <h4 className="font-extrabold text-slate-900 text-md">ระบุรายละเอียดการปรับปรุงแก้ไข</h4>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">ข้อความชี้แนะถึงคุณครูผู้ยื่น</label>
                  <textarea
                    rows="4"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="ระบุจุดที่ต้องการให้เพิ่มเติม เช่น เอกสารแนบใบคุณวุฒิของผู้บังคับบัญชาลูกเสือหมดอายุ..."
                    className="w-full border border-slate-200 rounded-xl p-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2 text-xs font-bold">
                  <button
                    onClick={() => { setShowRejectModal(false); setRejectReason(''); }}
                    className="py-2 px-4 text-slate-500 hover:bg-slate-100 rounded-lg transition-all"
                  >
                    ยกเลิก
                  </button>
                  <button
                    onClick={handleReject}
                    className="py-2 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-lg shadow-md transition-all"
                  >
                    ส่งข้อความแก้ไข
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ADMIN: USER EDIT MODAL */}
          {editingUser && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
              <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col my-8">
                {/* Modal Header */}
                <div className="bg-slate-900 p-4 text-white flex justify-between items-center shrink-0">
                  <h4 className="font-extrabold text-sm flex items-center gap-2">
                    <User size={16} className="text-yellow-400" />
                    <span>แก้ไขข้อมูลผู้ใช้งาน: {editingUser.name}</span>
                  </h4>
                  <button
                    onClick={() => setEditingUser(null)}
                    className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Modal Body */}
                <form onSubmit={handleSaveUserEdit} className="p-6 space-y-4 overflow-y-auto max-h-[70vh]">
                  
                  {/* Section: Core Profile */}
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-amber-600 uppercase tracking-wider border-b border-slate-100 pb-1">👤 ข้อมูลส่วนตัวพื้นฐาน</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">ชื่อ-นามสกุล</label>                      <input
                          type="text"
                          required
                          value={editUserName}
                          onChange={(e) => setEditUserName(e.target.value)}
                          className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">เบอร์โทรศัพท์</label>
                        <input
                          type="text"
                          required
                          value={editUserPhone}
                          onChange={(e) => setEditUserPhone(e.target.value)}
                          className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-semibold font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">อีเมลผู้ใช้งาน</label>
                        <input
                          type="email"
                          required
                          value={editUserEmail}
                          onChange={(e) => setEditUserEmail(e.target.value)}
                          className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-semibold font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">โรงเรียน/หน่วยงานต้นสังกัด</label>
                        <select
                          value={editUserSchoolId}
                          onChange={(e) => setEditUserSchoolId(e.target.value)}
                          className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-bold"
                        >
                          {schools.map(s => (
                            <option key={s.id} value={s.id}>{s.name} ({s.district})</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">หมายเลขบัตรประชาชน (13 หลัก)</label>
                        <input
                          type="text"
                          maxLength={13}
                          required
                          value={editUserCitizenId}
                          onChange={(e) => setEditUserCitizenId(e.target.value.replace(/\D/g, ''))}
                          className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-semibold font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">รหัสผ่านสำหรับเข้าใช้งาน</label>
                        <input
                          type="password"
                          required
                          value={editUserPassword}
                          onChange={(e) => setEditUserPassword(e.target.value)}
                          className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-semibold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">ประเภทบุคลากร</label>
                        <select
                          value={editUserPosition}
                          onChange={(e) => {
                            setEditUserPosition(e.target.value);
                            const firstStd = OFFICIAL_POSITIONS[e.target.value]?.[0] || '';
                            setEditUserPositionText(firstStd);
                            setIsCustomEditPosition(false);
                          }}
                          className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-bold"
                        >
                          <option value="teacher">ครู</option>
                          <option value="executive">ผู้บริหารสถานศึกษา</option>
                          <option value="personnel">บุคลากรทางการศึกษา</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">ตำแหน่งจริง/วิทยฐานะ</label>
                        <select
                          value={isCustomEditPosition ? 'custom' : editUserPositionText}
                          onChange={(e) => {
                            if (e.target.value === 'custom') {
                              setIsCustomEditPosition(true);
                              setEditUserPositionText('');
                            } else {
                              setIsCustomEditPosition(false);
                              setEditUserPositionText(e.target.value);
                            }
                          }}
                          className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-bold"
                        >
                          {(OFFICIAL_POSITIONS[editUserPosition] || []).map((pos, idx) => (
                            <option key={idx} value={pos}>{pos}</option>
                          ))}
                          <option value="custom">✏️ อื่นๆ (กรอกเอง)</option>
                        </select>

                        {isCustomEditPosition && (
                          <div className="animate-in slide-in-from-top-1 duration-200">
                            <input
                              type="text"
                              required
                              value={editUserPositionText}
                              onChange={(e) => setEditUserPositionText(e.target.value)}
                              placeholder="ระบุตำแหน่งจริง/วิทยฐานะ"
                              className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-semibold"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">ระดับสิทธิ์การเข้าใช้งาน</label>
                        <select
                          value={editUserRole}
                          onChange={(e) => setEditUserRole(e.target.value)}
                          className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-bold"
                        >
                          <option value="school">หน่วยงาน/บุคคล(ผู้ยื่นคำร้อง)</option>
                          <option value="admin">เจ้าหน้าที่เขตพื้นที่ฯ (แอดมิน)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Section: Wood Badge Qualifications */}
                  <div className="space-y-3 pt-2">
                    <p className="text-xs font-bold text-amber-600 uppercase tracking-wider border-b border-slate-100 pb-1">⚜ เครื่องหมายวูดแบดจ์ & ใบแต่งตั้ง</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">คุณวุฒิวูดแบดจ์</label>
                        <select
                          value={editUserBeads}
                          onChange={(e) => setEditUserBeads(e.target.value)}
                          className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-bold"
                        >
                          <option value="ไม่มีคุณวุฒิ">ไม่มีคุณวุฒิ</option>
                          <option value="ความรู้เบื้องต้น (B.T.C.)">ความรู้เบื้องต้น (B.T.C.)</option>
                          <option value="ความรู้ชั้นสูง (A.T.C.)">ความรู้ชั้นสูง (A.T.C.)</option>
                          <option value="วูดแบดจ์ 2 ท่อน (W.B.)">วูดแบดจ์ 2 ท่อน (W.B.)</option>
                          <option value="วูดแบดจ์ 3 ท่อน (A.L.T.)">วูดแบดจ์ 3 ท่อน (A.L.T.)</option>
                          <option value="วูดแบดจ์ 4 ท่อน (L.T.)">วูดแบดจ์ 4 ท่อน (L.T.)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">เลขที่ใบแต่งตั้ง (ล.ท. ๑๓)</label>
                        <input
                          type="text"
                          required
                          value={editUserCertNo}
                          onChange={(e) => setEditUserCertNo(e.target.value)}
                          className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-semibold font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">วันที่ได้รับสิทธิ์/แต่งตั้ง</label>
                        <input
                          type="text"
                          required
                          value={editUserApprovedDate}
                          onChange={(e) => setEditUserApprovedDate(e.target.value)}
                          className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-yellow-400 font-semibold"
                        />
                      </div>
                    </div>

                    {editUserBeads !== 'ไม่มีคุณวุฒิ' && (
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center justify-between text-[11px] font-semibold mt-3 animate-in slide-in-from-top-1 duration-200">
                        <span className="text-slate-600">📄 ไฟล์วุฒิบัตรคุณวุฒิ:</span>
                        {editingUser && getUserCredentials()[editingUser.name]?.certificateFile ? (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const creds = getUserCredentials();
                                const c = creds[editingUser.name];
                                const link = document.createElement('a');
                                link.href = c.certificateFile;
                                link.download = c.certificateFileName || 'woodbadge_certificate.pdf';
                                document.body.appendChild(link);
                                link.click();
                                document.body.removeChild(link);
                              }}
                              className="text-emerald-600 hover:text-emerald-700 font-extrabold cursor-pointer"
                            >
                              ดาวน์โหลด ({getUserCredentials()[editingUser.name]?.certificateFileName || 'ไฟล์แนบ'})
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm('คุณต้องการลบไฟล์วุฒิบัตรนี้ใช่หรือไม่?')) {
                                  const credentials = getUserCredentials();
                                  const c = credentials[editingUser.name];
                                  if (c) {
                                    delete c.certificateFile;
                                    delete c.certificateFileName;
                                    delete c.certificateFileSize;
                                    saveUserCredentials(credentials);
                                    alert('ลบไฟล์วุฒิบัตรเรียบร้อยแล้ว');
                                    // Trigger state refresh
                                    setRegisteredUsers(getRegisteredUsers());
                                  }
                                }
                              }}
                              className="text-rose-600 hover:text-rose-700 font-extrabold cursor-pointer"
                            >
                              ลบไฟล์
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-400 font-bold">ไม่มีไฟล์แนบ</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setEditingUser(null)}
                      className="py-2.5 px-4 text-slate-500 hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="submit"
                      className="py-2.5 px-5 bg-slate-900 hover:bg-yellow-400 hover:text-slate-950 text-yellow-400 rounded-lg shadow-md transition-all cursor-pointer"
                    >
                      บันทึกการแก้ไข
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      )}

      {/* 4. PRINT TEMPLATE FOR สลช.11.1 (OFF-SCREEN) */}
      <div 
        ref={printTemplateRef} 
        style={{ display: 'none', position: 'absolute', left: '-9999px', top: '-9999px', width: '210mm', minHeight: '297mm', boxSizing: 'border-box' }}
        className="bg-white text-black p-[20mm] font-sarabun text-[11pt] leading-normal"
      >
        <div className="relative">
          <div className="flex justify-center mb-4">
            <div className="w-[20mm] h-[20mm] border border-black rounded-full flex flex-col items-center justify-center relative overflow-hidden">
              <span className="text-[24pt]">⚜</span>
            </div>
          </div>
          <div className="absolute right-0 top-0 text-[10pt] font-semibold">สลช. ๑๑.๑</div>
        </div>

        <div className="text-center font-bold text-[10pt] mb-2">
          แบบรายงานค่าบำรุงลูกเสือและบุคลากรทางการลูกเสือ ประจำปี {reviewItem?.fiscalYear || docInputs.fiscalYear}
        </div>
        
        <div className="space-y-1 text-[11pt]">
          <div className="flex justify-between">
            <span><strong>จาก:</strong> กองลูกเสือ / หน่วยงาน {reviewItem?.schoolName || user?.schoolName || 'โรงเรียน'}</span>
            <span><strong>ถึง:</strong> สำนักงานลูกเสือเขตพื้นที่การศึกษามัธยมศึกษากรุงเทพมหานคร เขต 1</span>
          </div>
          <div className="flex justify-between">
            <span><strong>ผู้นำส่ง:</strong> {reviewItem?.directorName || docInputs.directorName} (ผู้อำนวยการ/หัวหน้าหน่วยงาน)</span>
            <span><strong>วันที่จัดส่ง:</strong> {reviewItem?.submittedAt ? new Date(reviewItem.submittedAt).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' }) : 'รอดำเนินการ'}</span>
          </div>
          <div className="border-t border-black my-4"></div>
        </div>

        <p className="text-[11pt] text-justify mb-4">
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;กองลูกเสือขอส่งรายงานรายละเอียดจำนวนลูกเสือ เนตรนารี และผู้บังคับบัญชาลูกเสือ พร้อมด้วยเงินค่าบำรุงลูกเสือประจำปี ดังตารางสรุปต่อไปนี้:
        </p>

        <table className="w-full text-center border-collapse border border-black text-[9.5pt] mb-8 font-semibold">
          <thead>
            <tr className="bg-slate-50 border-b border-black">
              <th className="border-r border-black p-2 font-bold" rowSpan="2">ประเภท</th>
              <th className="border-r border-black p-2 font-bold" rowSpan="2">อัตราจัดเก็บ</th>
              <th className="border-r border-black p-2 font-bold" rowSpan="2">จำนวนคน (๑)</th>
              <th className="border-r border-black p-2 font-bold" rowSpan="2">หักค่าบำรุงลูกเสือโลก (๒)<br/>(คนละ ๐.๕๐)</th>
              <th className="border-r border-black p-2 font-bold" colSpan="2">เงินที่เก็บไว้ที่กองลูกเสือ (๓)</th>
              <th className="border-r border-black p-2 font-bold" rowSpan="2">คงเหลือนำส่ง (๔)<br/>(คนละ ๑.๓๕)</th>
              <th className="p-2 font-bold" colSpan="2">เงินที่นำส่งทั้งสิ้น (๕)</th>
            </tr>
            <tr className="bg-slate-50 border-b border-black">
              <th className="border-r border-black p-1 font-bold">อัตรา/คน</th>
              <th className="border-r border-black p-1 font-bold">รวมจำนวนเงิน</th>
              <th className="border-r border-black p-1 font-bold">อัตรา/คน</th>
              <th className="p-1 font-bold">รวมนำส่ง</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-black">
              <td className="border-r border-black p-2 text-left">ลูกเสือ/เนตรนารี (ทุกประเภท)</td>
              <td className="border-r border-black p-2">๕</td>
              <td className="border-r border-black p-2">
                {reviewItem 
                  ? (reviewItem.scoutSamrong + reviewItem.scoutSamarn + reviewItem.scoutSamarnRunYai + reviewItem.scoutWisamarn) 
                  : breakdown.totalScoutsCount}
              </td>
              <td className="border-r border-black p-2">
                {reviewItem 
                  ? ((reviewItem.scoutSamrong + reviewItem.scoutSamarn + reviewItem.scoutSamarnRunYai + reviewItem.scoutWisamarn) * 0.50).toFixed(2)
                  : (breakdown.totalScoutsCount * 0.50).toFixed(2)}
              </td>
              <td className="border-r border-black p-2">๓.๑๕</td>
              <td className="border-r border-black p-2">
                {reviewItem
                  ? ((reviewItem.scoutSamrong + reviewItem.scoutSamarn + reviewItem.scoutSamarnRunYai + reviewItem.scoutWisamarn) * 3.15).toFixed(2)
                  : breakdown.scoutSchoolRetained.toFixed(2)}
              </td>
              <td className="border-r border-black p-2">๑.๓๕</td>
              <td className="border-r border-black p-2">๑.๘๕</td>
              <td className="p-2 font-bold">
                {reviewItem
                  ? Number(reviewItem.submittedScoutsAmount || 0).toFixed(2)
                  : breakdown.scoutSubmittedAmt.toFixed(2)}
              </td>
            </tr>

            <tr className="border-b border-black">
              <td className="border-r border-black p-2 text-left">ผู้บังคับบัญชาลูกเสือ (รายปี)</td>
              <td className="border-r border-black p-2">๓๐</td>
              <td className="border-r border-black p-2">{reviewItem ? reviewItem.leadersAnnual : docInputs.leadersAnnual}</td>
              <td className="border-r border-black p-2">-</td>
              <td className="border-r border-black p-2">-</td>
              <td className="border-r border-black p-2">-</td>
              <td className="border-r border-black p-2">๓๐</td>
              <td className="border-r border-black p-2">๓๐</td>
              <td className="p-2 font-bold">
                {reviewItem
                  ? Number(reviewItem.submittedLeadersAnnualAmount || 0).toFixed(2)
                  : breakdown.leadersAnnualAmt.toFixed(2)}
              </td>
            </tr>

            <tr className="border-b border-black">
              <td className="border-r border-black p-2 text-left">ผู้บังคับบัญชาลูกเสือ (ตลอดชีพ)</td>
              <td className="border-r border-black p-2">๓๐๐</td>
              <td className="border-r border-black p-2">{reviewItem ? reviewItem.leadersLifetime : docInputs.leadersLifetime}</td>
              <td className="border-r border-black p-2">-</td>
              <td className="border-r border-black p-2">-</td>
              <td className="border-r border-black p-2">-</td>
              <td className="border-r border-black p-2">๓๐๐</td>
              <td className="border-r border-black p-2">๓๐๐</td>
              <td className="p-2 font-bold">
                {reviewItem
                  ? Number(reviewItem.submittedLeadersLifetimeAmount || 0).toFixed(2)
                  : breakdown.leadersLifetimeAmt.toFixed(2)}
              </td>
            </tr>

            <tr className="border-b border-black">
              <td className="border-r border-black p-2 text-left">เจ้าหน้าที่/บุคลากร (ตลอดชีพ)</td>
              <td className="border-r border-black p-2">๓๐๐</td>
              <td className="border-r border-black p-2">{reviewItem ? reviewItem.officialsLifetime : docInputs.officialsLifetime}</td>
              <td className="border-r border-black p-2">-</td>
              <td className="border-r border-black p-2">-</td>
              <td className="border-r border-black p-2">-</td>
              <td className="border-r border-black p-2">๓๐๐</td>
              <td className="border-r border-black p-2">๓๐๐</td>
              <td className="p-2 font-bold">
                {reviewItem
                  ? Number(reviewItem.submittedOfficialsLifetimeAmount || 0).toFixed(2)
                  : breakdown.officialsLifetimeAmt.toFixed(2)}
              </td>
            </tr>

            <tr className="border-t-2 border-black font-extrabold bg-slate-100">
              <td className="border-r border-black p-2 text-left" colSpan="2">รวมเป็นเงินทั้งสิ้น (บาท)</td>
              <td className="border-r border-black p-2">
                {reviewItem
                  ? (reviewItem.scoutSamrong + reviewItem.scoutSamarn + reviewItem.scoutSamarnRunYai + reviewItem.scoutWisamarn + reviewItem.leadersAnnual + reviewItem.leadersLifetime + reviewItem.officialsLifetime)
                  : (breakdown.totalScoutsCount + Number(docInputs.leadersAnnual) + Number(docInputs.leadersLifetime) + Number(docInputs.officialsLifetime))}
              </td>
              <td className="border-r border-black p-2">
                {reviewItem
                  ? ((reviewItem.scoutSamrong + reviewItem.scoutSamarn + reviewItem.scoutSamarnRunYai + reviewItem.scoutWisamarn) * 0.50).toFixed(2)
                  : (breakdown.totalScoutsCount * 0.50).toFixed(2)}
              </td>
              <td className="border-r border-black p-2">-</td>
              <td className="border-r border-black p-2">
                {reviewItem
                  ? ((reviewItem.scoutSamrong + reviewItem.scoutSamarn + reviewItem.scoutSamarnRunYai + reviewItem.scoutWisamarn) * 3.15).toFixed(2)
                  : breakdown.scoutSchoolRetained.toFixed(2)}
              </td>
              <td className="border-r border-black p-2">-</td>
              <td className="border-r border-black p-2">-</td>
              <td className="p-2 text-[10.5pt] font-extrabold text-slate-900 underline">
                ฿{reviewItem
                  ? Number(reviewItem.netAmount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })
                  : breakdown.netAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </td>
            </tr>
          </tbody>
        </table>

        <div className="mt-12 flex flex-col items-end text-[11pt] space-y-6 mr-8 font-semibold">
          <div className="text-center space-y-4">
            <p>ลงชื่อ..........................................................ผู้นำส่ง</p>
            <p>( {reviewItem?.directorName || docInputs.directorName} )</p>
            <p>ตำแหน่ง: ผู้อำนวยการ/หัวหน้าหน่วยงาน {reviewItem?.schoolName || user?.schoolName || ''}</p>
          </div>
        </div>

        <div className="mt-16 text-[9.5pt] border-t border-slate-200 pt-3 text-slate-500 font-semibold space-y-1">
          <p>*หมายเหตุ: แบบรายงานนี้ใช้จัดทำเป็นหลักฐานแนบเพื่อชำระค่าธรรมเนียมบำรุงลูกเสือตามระเบียบ</p>
          <p>จัดพิมพ์โดยระบบอัตโนมัติ SESAO 1 Scout Connect ณ วันที่ {new Date().toLocaleDateString('th-TH')}</p>
        </div>
      </div>

      {/* Hidden สลช.1 PDF Layout */}
      <div className="hidden">
        <div ref={slc1Ref} className="w-[210mm] min-h-[297mm] p-12 bg-white text-black font-serif relative box-border" style={{ fontFamily: '"TH Sarabun New", Sarabun, "Thai Sans Neue", sans-serif' }}>
          <div className="absolute top-12 right-12 font-bold text-sm">สลช. ๑</div>
          
          <div className="flex flex-col items-center mb-6 mt-4">
            <div className="mb-2" style={{ width: '4cm', height: '4cm' }}>
               <img src="/logo/logo_black.png" alt="Scout Logo" className="w-full h-full object-contain" />
            </div>
            <h1 className="font-bold text-lg mb-4">แบบคำร้องขอจัดตั้งกลุ่มหรือกองลูกเสือ</h1>
          </div>

          <div className="w-full text-sm leading-8">
            <div className="flex justify-end space-x-2">
              <span className="w-16">เขียนที่</span>
              <span className="border-b border-dotted border-black w-64 text-center">{toThaiNumeral(docInputs.writtenAt)}</span>
            </div>
            <div className="flex justify-end space-x-2 items-baseline mt-2 mb-6">
              <span className="w-16">วันที่</span>
              <span className="border-b border-dotted border-black w-64 text-center">{toThaiNumeral(docInputs.docDate)}</span>
            </div>

            <div className="flex space-x-2 items-baseline mb-2">
              <span className="w-16">ข้าพเจ้า</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.writerName)}</span>
              <span className="w-16 text-right">ตำแหน่ง</span>
              <span className="border-b border-dotted border-black w-64 text-center">{toThaiNumeral(docInputs.writerPosition)}</span>
            </div>

            <div className="flex space-x-2 items-baseline mb-2">
              <span className="w-20">บ้านเลขที่</span>
              <span className="border-b border-dotted border-black w-24 text-center">{toThaiNumeral(docInputs.addressHouseNo)}</span>
              <span className="w-12 text-center">หมู่ที่</span>
              <span className="border-b border-dotted border-black w-24 text-center">{toThaiNumeral(docInputs.addressMoo)}</span>
              <span className="w-12 text-center">ถนน</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.addressRoad)}</span>
              <span className="w-20 text-right">แขวง/ตำบล</span>
              <span className="border-b border-dotted border-black w-32 text-center">{toThaiNumeral(docInputs.addressSubDistrict)}</span>
            </div>

            <div className="flex space-x-2 items-baseline mb-6">
              <span className="w-20">เขต/อำเภอ</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.addressDistrict)}</span>
              <span className="w-12 text-center">จังหวัด</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.addressProvince)}</span>
              <span className="w-16 text-right">โทรศัพท์</span>
              <span className="border-b border-dotted border-black w-32 text-center">{toThaiNumeral(docInputs.addressPhone)}</span>
            </div>

            <div className="flex mb-2">
              <span className="w-24">ยื่นคำร้องต่อ</span>
              <div className="flex flex-col ml-2 space-y-2">
                <div className="flex items-center space-x-2">
                  <div className={`w-4 h-4 border border-black flex items-center justify-center ${docInputs.submitTo === 'เลขาธิการสำนักงานลูกเสือแห่งชาติ' ? 'bg-black text-white text-xs' : ''}`}>
                    {docInputs.submitTo === 'เลขาธิการสำนักงานลูกเสือแห่งชาติ' && '✓'}
                  </div>
                  <span>เลขาธิการสำนักงานลูกเสือแห่งชาติ</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className={`w-4 h-4 border border-black flex items-center justify-center ${docInputs.submitTo === 'ผู้อำนวยการลูกเสือจังหวัด' ? 'bg-black text-white text-xs' : ''}`}>
                    {docInputs.submitTo === 'ผู้อำนวยการลูกเสือจังหวัด' && '✓'}
                  </div>
                  <span>ผู้อำนวยการลูกเสือจังหวัด</span>
                </div>
              </div>
            </div>

            <div className="mb-2 mt-4 ml-8">
              <span>ข้อ ๑ ข้าพเจ้าประสงค์ขอจัดฝึกอบรมลูกเสือตามวัตถุประสงค์คณะลูกเสือแห่งชาติ มีผู้สมัครเข้าเป็นลูกเสือถึงวันที่ยื่นคำร้อง จำนวน</span>
              <span className="border-b border-dotted border-black w-24 inline-block text-center mx-2">{toThaiNumeral(docInputs.applicantCount)}</span>
              <span>คน จึงขอดำเนินการ ดังนี้</span>
            </div>

            <div className="ml-16 space-y-2 mb-4">
              <div className="flex items-center space-x-2">
                <div className={`w-4 h-4 border border-black flex items-center justify-center ${docInputs.troopType === 'group' ? 'bg-black text-white text-xs' : ''}`}>
                  {docInputs.troopType === 'group' && '✓'}
                </div>
                <span>ขอตั้งกลุ่มลูกเสือ กลุ่มที่</span>
                <span className="border-b border-dotted border-black w-48 text-center">{docInputs.troopType === 'group' ? toThaiNumeral(docInputs.groupNumber) : ''}</span>
              </div>

              <div className="flex items-center space-x-2">
                <div className={`w-4 h-4 border border-black flex items-center justify-center ${docInputs.troopType === 'unit' ? 'bg-black text-white text-xs' : ''}`}>
                  {docInputs.troopType === 'unit' && '✓'}
                </div>
                <span>ขอตั้งกองลูกเสือ กองที่</span>
                <span className="border-b border-dotted border-black w-24 text-center">{docInputs.troopType === 'unit' ? toThaiNumeral(docInputs.troopNumber) : ''}</span>
                <span>กลุ่มที่</span>
                <span className="border-b border-dotted border-black w-24 text-center">{docInputs.troopType === 'unit' ? toThaiNumeral(docInputs.groupNumber) : ''}</span>
                <span>ประเภท</span>
                <span className="border-b border-dotted border-black w-32 text-center">{docInputs.troopType === 'unit' ? toThaiNumeral(docInputs.troopCategory) : ''}</span>
              </div>
              
              <div className="flex items-center space-x-2 pl-6">
                <span>ที่ตั้ง เลขที่</span>
                <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.troopLocation || [docInputs.addressHouseNo, docInputs.addressMoo && `หมู่ ${docInputs.addressMoo}`, docInputs.addressRoad && `ถ.${docInputs.addressRoad}`, docInputs.addressSubDistrict && `ต.${docInputs.addressSubDistrict}`, docInputs.addressDistrict && `อ.${docInputs.addressDistrict}`, docInputs.addressProvince && `จ.${docInputs.addressProvince}`].filter(Boolean).join(' '))}</span>
                <span>รหัสไปรษณีย์</span>
                <span className="border-b border-dotted border-black w-24 text-center">{toThaiNumeral(docInputs.addressPostalCode)}</span>
              </div>
            </div>

            <div className="ml-8 mb-4 mt-8">
              <div className="flex">
                <span>ข้อ ๒ ข้าพเจ้าขอเสนอชื่อตั้งกลุ่มลูกเสือหรือกองลูกเสือ ชื่อ</span>
                <span className="border-b border-dotted border-black flex-1 inline-block text-center mx-2">{toThaiNumeral(docInputs.proposedName)}</span>
              </div>
              <div className="flex space-x-2 items-baseline mt-2 pl-8">
                <span>กลุ่มที่</span>
                <span className="border-b border-dotted border-black w-32 text-center">{toThaiNumeral(docInputs.groupNumber)}</span>
                <span>กองที่</span>
                <span className="border-b border-dotted border-black w-32 text-center">{toThaiNumeral(docInputs.troopNumber)}</span>
                <span>ประเภท</span>
                <span className="border-b border-dotted border-black w-48 text-center">{toThaiNumeral(docInputs.troopCategory)}</span>
                <span>เหล่า</span>
                <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.troopBranch)}</span>
              </div>
            </div>

            <div className="ml-8 mb-2">
              <span>ข้อ ๓ การขอจัดตั้งกลุ่มลูกเสือหรือกองลูกเสือ มีผู้บังคับบัญชาลูกเสือ จำนวน</span>
              <span className="border-b border-dotted border-black w-24 inline-block text-center mx-2">{toThaiNumeral(docInputs.commanders?.length || 0)}</span>
              <span>คน ต่อไปนี้</span>
            </div>

            <div className="ml-16 space-y-2 mb-8">
              {[0, 1, 2].map(idx => (
                <div key={idx} className="flex space-x-2">
                  <span className="w-8">๓.{toThaiNumeral(idx+1)}</span>
                  <span className="border-b border-dotted border-black w-[300px] text-center">{toThaiNumeral(docInputs.commanders?.[idx]?.name || '')}</span>
                  <span>วุฒิทางลูกเสือ</span>
                  <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.commanders?.[idx]?.qualification || '')}</span>
                </div>
              ))}
            </div>

            <div className="ml-16 mb-12">
              <span>จึงเรียนมาเพื่อโปรดพิจารณา</span>
            </div>

              <div className="flex justify-end pr-12">
              <div className="flex flex-col items-center">
                <div className="flex space-x-2">
                  <span>ลงชื่อ</span>
                  <span className="border-b border-dotted border-black w-64 inline-block"></span>
                  <span>ผู้ยื่นคำร้อง</span>
                </div>
                <div className="mt-2">
                  <span>(</span>
                  <span className="border-b border-dotted border-black w-64 inline-block text-center">{docInputs.writerName}</span>
                  <span>)</span>
                </div>
                <div className="mt-2 text-center">
                  ผู้อำนวยการลูกเสือโรงเรียน / ผู้กำกับกองลูกเสือนอกโรงเรียน
                </div>
              </div>
            </div>

            {/* Bottom Boxes */}
            <div className="grid grid-cols-2 gap-4 mt-6 text-sm leading-6">
              <div className="border border-black p-4 min-h-[140px]">
                <div className="text-center mb-2">ความเห็นของเจ้าหน้าที่ลูกเสือ</div>
                <div className="border-b border-dotted border-black w-full mt-4"></div>
                <div className="border-b border-dotted border-black w-full mt-4"></div>
                <div className="border-b border-dotted border-black w-full mt-4"></div>
                <div className="mt-4 flex space-x-2 pl-4">
                  <span>ลงชื่อ</span>
                  <span className="border-b border-dotted border-black flex-1 inline-block"></span>
                </div>
                <div className="mt-1 flex space-x-2 pl-12 pr-4">
                  <span>(</span>
                  <span className="border-b border-dotted border-black flex-1 inline-block"></span>
                  <span>)</span>
                </div>
              </div>

              <div className="border border-black p-4 min-h-[140px]">
                <div className="flex flex-col space-y-2 pl-12 mb-2 mt-1">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border border-black"></div>
                    <span>เห็นควรตามคำร้องขอ</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border border-black"></div>
                    <span>ไม่เห็นควร</span>
                  </div>
                </div>
                <div className="border-b border-dotted border-black w-full mt-4"></div>
                <div className="mt-4 flex space-x-2 pl-4">
                  <span>ลงชื่อ</span>
                  <span className="border-b border-dotted border-black flex-1 inline-block"></span>
                </div>
                <div className="mt-1 flex space-x-2 pl-12 pr-4">
                  <span>(</span>
                  <span className="border-b border-dotted border-black flex-1 inline-block"></span>
                  <span>)</span>
                </div>
              </div>
            </div>
            
            {/* Red Stamp Logo */}
            <div className="absolute bottom-6 right-0 z-10 pointer-events-none" style={{ width: '4cm', height: '4cm' }}>
              <img src="/logo/logo_red.png" alt="Red Stamp" className="w-full h-full object-contain mix-blend-multiply opacity-90" />
            </div>
          </div>
        </div>
      </div>

      {/* Hidden สลช.2 PDF Layout */}
      <div className="hidden">
        <div ref={slc2Ref} className="w-[210mm] min-h-[297mm] p-12 bg-white text-black font-serif relative box-border text-[11pt] leading-8" style={{ fontFamily: '"TH Sarabun New", Sarabun, "Thai Sans Neue", sans-serif' }}>
          <div className="absolute top-12 right-12 font-bold text-sm">สลช. ๒</div>
          
          <div className="flex flex-col items-center mb-2 mt-1">
            <div className="mb-1" style={{ width: '4cm', height: '4cm' }}>
               <img src="/logo/logo_black.png" alt="Scout Logo" className="w-full h-full object-contain" />
            </div>
            <h1 className="font-bold text-lg mb-2">ใบสมัครเป็นผู้บังคับบัญชาลูกเสือ</h1>
          </div>

          <div className="w-full text-[11pt] leading-7">
            <div className="flex justify-end space-x-2">
              <span className="w-16">เขียนที่</span>
              <span className="border-b border-dotted border-black w-64 text-center">{toThaiNumeral(docInputs.slc2WrittenAt)}</span>
            </div>
            <div className="flex justify-end space-x-2 items-baseline mt-1 mb-2">
              <span className="w-16">วันที่</span>
              <span className="border-b border-dotted border-black w-64 text-center">{toThaiNumeral(docInputs.slc2DocDate)}</span>
            </div>

            <div className="flex space-x-2 items-baseline mb-2">
              <span className="w-24">ยื่นคำร้องต่อ</span>
              <div className="flex items-center space-x-2">
                <div className={`w-4 h-4 border border-black flex items-center justify-center ${docInputs.slc2SubmitTo === 'เลขาธิการสำนักงานลูกเสือแห่งชาติ' ? 'bg-black text-white text-xs' : ''}`}>
                  {docInputs.slc2SubmitTo === 'เลขาธิการสำนักงานลูกเสือแห่งชาติ' && '✓'}
                </div>
                <span>เลขาธิการสำนักงานลูกเสือแห่งชาติ</span>
              </div>
              <div className="flex items-center space-x-2 ml-4">
                <div className={`w-4 h-4 border border-black flex items-center justify-center ${docInputs.slc2SubmitTo === 'ผู้อำนวยการลูกเสือจังหวัด' ? 'bg-black text-white text-xs' : ''}`}>
                  {docInputs.slc2SubmitTo === 'ผู้อำนวยการลูกเสือจังหวัด' && '✓'}
                </div>
                <span>ผู้อำนวยการลูกเสือจังหวัด</span>
              </div>
            </div>

            <div className="flex space-x-2 items-baseline mt-2 mb-2">
              <span className="w-16 ml-16">ข้าพเจ้า</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.writerName)}</span>
              <span className="w-32 text-right">เลขประจำตัวประชาชน</span>
              <span className="border-b border-dotted border-black w-48 text-center">{toThaiNumeral(docInputs.applicantIdCard)}</span>
            </div>

            <div className="flex space-x-2 items-baseline mb-2">
              <span className="w-12">อาชีพ</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.applicantOccupation)}</span>
              <span className="w-16 text-right">ตำแหน่ง</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.applicantPosition)}</span>
            </div>

            <div className="flex space-x-2 items-baseline mb-2">
              <span className="w-16">สถานศึกษา</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.slc2SchoolName)}</span>
              <span className="w-20 text-right">แขวง/ตำบล</span>
              <span className="border-b border-dotted border-black w-48 text-center">{toThaiNumeral(docInputs.slc2SchoolSubDistrict)}</span>
            </div>

            <div className="flex space-x-2 items-baseline mb-2">
              <span className="w-20">เขต/อำเภอ</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.slc2SchoolDistrict)}</span>
              <span className="w-16 text-right">จังหวัด</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.slc2SchoolProvince)}</span>
              <span className="w-24 text-right">อยู่บ้านเลขที่</span>
              <span className="border-b border-dotted border-black w-24 text-center">{toThaiNumeral(docInputs.slc2AddressHouseNo)}</span>
              <span className="w-12 text-center">หมู่ที่</span>
              <span className="border-b border-dotted border-black w-16 text-center">{toThaiNumeral(docInputs.slc2AddressMoo)}</span>
            </div>

            <div className="flex space-x-2 items-baseline mb-2">
              <span className="w-10">ถนน</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.slc2AddressRoad)}</span>
              <span className="w-20 text-right">แขวง/ตำบล</span>
              <span className="border-b border-dotted border-black w-32 text-center">{toThaiNumeral(docInputs.slc2AddressSubDistrict)}</span>
              <span className="w-20 text-right">เขต/อำเภอ</span>
              <span className="border-b border-dotted border-black w-32 text-center">{toThaiNumeral(docInputs.slc2AddressDistrict)}</span>
              <span className="w-16 text-right">จังหวัด</span>
              <span className="border-b border-dotted border-black w-32 text-center">{toThaiNumeral(docInputs.slc2AddressProvince)}</span>
            </div>

            <div className="flex space-x-2 items-baseline mb-2">
              <span className="w-24">รหัสไปรษณีย์</span>
              <span className="border-b border-dotted border-black w-24 text-center">{toThaiNumeral(docInputs.slc2AddressPostalCode)}</span>
              <span className="w-16 text-right">โทรศัพท์</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.slc2AddressPhone)}</span>
              <span className="w-24 text-right">วันเดือนปีเกิด</span>
              <span className="border-b border-dotted border-black w-32 text-center">{toThaiNumeral(docInputs.applicantDob)}</span>
              <span className="w-12 text-center">อายุ</span>
              <span className="border-b border-dotted border-black w-16 text-center">{toThaiNumeral(docInputs.applicantAge)}</span>
              <span>ปี</span>
            </div>

            <div className="flex space-x-2 items-baseline mb-2">
              <span className="w-36">ข้าพเจ้ามีวุฒิทางลูกเสือ</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.applicantScoutQual)}</span>
              <span className="w-16 text-center">ประเภท</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.slc2ScoutType)}</span>
            </div>

            <div className="ml-16 mb-2">
              <span className="font-bold">ข้าพเจ้าขอสมัครเป็นผู้บังคับบัญชาลูกเสือในตำแหน่ง</span>
            </div>

            <div className="ml-16 space-y-1 mb-2">
              <div className="flex items-center space-x-2">
                <div className={`w-4 h-4 border border-black flex items-center justify-center ${docInputs.leaderPosition === 'ผู้อำนวยการลูกเสือโรงเรียน' ? 'bg-black text-white text-xs' : ''}`}>
                  {docInputs.leaderPosition === 'ผู้อำนวยการลูกเสือโรงเรียน' && '✓'}
                </div>
                <span>ผู้อำนวยการลูกเสือโรงเรียน</span>
                <div className="w-12"></div>
                <div className={`w-4 h-4 border border-black flex items-center justify-center ${docInputs.leaderPosition === 'รองผู้อำนวยการลูกเสือโรงเรียน' ? 'bg-black text-white text-xs' : ''}`}>
                  {docInputs.leaderPosition === 'รองผู้อำนวยการลูกเสือโรงเรียน' && '✓'}
                </div>
                <span>รองผู้อำนวยการลูกเสือโรงเรียน</span>
              </div>
              <div className="flex space-x-2 items-baseline pl-6">
                <span>สังกัด กองลูกเสือโรงเรียน</span>
                <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral((docInputs.leaderPosition === 'ผู้อำนวยการลูกเสือโรงเรียน' || docInputs.leaderPosition === 'รองผู้อำนวยการลูกเสือโรงเรียน') ? docInputs.slc2ApplyUnitName : '')}</span>
              </div>

              <div className="flex items-center space-x-2 mt-2">
                <div className={`w-4 h-4 border border-black flex items-center justify-center ${docInputs.leaderPosition === 'ผู้กำกับกลุ่มลูกเสือ' ? 'bg-black text-white text-xs' : ''}`}>
                  {docInputs.leaderPosition === 'ผู้กำกับกลุ่มลูกเสือ' && '✓'}
                </div>
                <span>ผู้กำกับกลุ่มลูกเสือ</span>
                <div className="w-4"></div>
                <div className={`w-4 h-4 border border-black flex items-center justify-center ${docInputs.leaderPosition === 'รองผู้กำกับกลุ่มลูกเสือ' ? 'bg-black text-white text-xs' : ''}`}>
                  {docInputs.leaderPosition === 'รองผู้กำกับกลุ่มลูกเสือ' && '✓'}
                </div>
                <span>รองผู้กำกับกลุ่มลูกเสือ กลุ่มที่</span>
                <span className="border-b border-dotted border-black w-24 text-center">{toThaiNumeral((docInputs.leaderPosition === 'ผู้กำกับกลุ่มลูกเสือ' || docInputs.leaderPosition === 'รองผู้กำกับกลุ่มลูกเสือ') ? docInputs.slc2ApplyGroupNo : '')}</span>
                <span>เหล่า</span>
                <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral((docInputs.leaderPosition === 'ผู้กำกับกลุ่มลูกเสือ' || docInputs.leaderPosition === 'รองผู้กำกับกลุ่มลูกเสือ') ? docInputs.slc2ApplyBranch : '')}</span>
              </div>
              <div className="flex space-x-2 items-baseline pl-6">
                <span>สังกัด กลุ่มลูกเสือ</span>
                <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral((docInputs.leaderPosition === 'ผู้กำกับกลุ่มลูกเสือ' || docInputs.leaderPosition === 'รองผู้กำกับกลุ่มลูกเสือ') ? docInputs.slc2ApplyUnitName : '')}</span>
              </div>

              <div className="flex items-center space-x-2 mt-4">
                <div className={`w-4 h-4 border border-black flex items-center justify-center ${docInputs.leaderPosition === 'ผู้กำกับกองลูกเสือ' ? 'bg-black text-white text-xs' : ''}`}>
                  {docInputs.leaderPosition === 'ผู้กำกับกองลูกเสือ' && '✓'}
                </div>
                <span>ผู้กำกับกองลูกเสือ</span>
                <div className="w-4"></div>
                <div className={`w-4 h-4 border border-black flex items-center justify-center ${docInputs.leaderPosition === 'รองผู้กำกับกองลูกเสือ' ? 'bg-black text-white text-xs' : ''}`}>
                  {docInputs.leaderPosition === 'รองผู้กำกับกองลูกเสือ' && '✓'}
                </div>
                <span>รองผู้กำกับกองลูกเสือ ประเภท</span>
                <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral((docInputs.leaderPosition === 'ผู้กำกับกองลูกเสือ' || docInputs.leaderPosition === 'รองผู้กำกับกองลูกเสือ') ? docInputs.slc2ApplyType : '')}</span>
                <span>กองที่</span>
                <span className="border-b border-dotted border-black w-16 text-center">{toThaiNumeral((docInputs.leaderPosition === 'ผู้กำกับกองลูกเสือ' || docInputs.leaderPosition === 'รองผู้กำกับกองลูกเสือ') ? docInputs.slc2ApplyTroopNo : '')}</span>
              </div>
              <div className="flex space-x-2 items-baseline pl-6">
                <span>กลุ่มที่</span>
                <span className="border-b border-dotted border-black w-24 text-center">{toThaiNumeral((docInputs.leaderPosition === 'ผู้กำกับกองลูกเสือ' || docInputs.leaderPosition === 'รองผู้กำกับกองลูกเสือ') ? docInputs.slc2ApplyGroupNo : '')}</span>
                <span>เหล่า</span>
                <span className="border-b border-dotted border-black w-32 text-center">{toThaiNumeral((docInputs.leaderPosition === 'ผู้กำกับกองลูกเสือ' || docInputs.leaderPosition === 'รองผู้กำกับกองลูกเสือ') ? docInputs.slc2ApplyBranch : '')}</span>
                <span>สังกัด กองลูกเสือ</span>
                <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral((docInputs.leaderPosition === 'ผู้กำกับกองลูกเสือ' || docInputs.leaderPosition === 'รองผู้กำกับกองลูกเสือ') ? docInputs.slc2ApplyUnitName : '')}</span>
              </div>
            </div>

            <div className="ml-16 mb-2 text-justify">
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;ข้าพเจ้าขอรับรองว่า เป็นผู้มีคุณสมบัติตามข้อบังคับคณะกรรมการบริหารลูกเสือแห่งชาติ และข้าพเจ้ายอมประพฤติตนตามข้อบังคับ วินัย และแบบธรรมเนียมของลูกเสือทุกประการ
            </div>

            <div className="ml-16 mb-6">
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;จึงเรียนมาเพื่อโปรดพิจารณา
            </div>

            <div className="flex justify-end pr-12 mb-6">
              <div className="flex flex-col items-center">
                <div className="flex space-x-2">
                  <span>ลงชื่อ</span>
                  <span className="border-b border-dotted border-black w-48 inline-block"></span>
                  <span>ผู้ยื่นใบสมัคร</span>
                </div>
                <div className="mt-2">
                  <span>(</span>
                  <span className="border-b border-dotted border-black w-48 inline-block text-center">{toThaiNumeral(docInputs.writerName)}</span>
                  <span>)</span>
                </div>
              </div>
            </div>

            <div className="text-center font-bold mb-4">คำรับรอง</div>
            
            <div className="flex space-x-2 items-baseline mb-2 ml-16">
              <span className="w-16">ข้าพเจ้า</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.endorserName)}</span>
              <span className="w-32 text-center">ตำแหน่งทางการลูกเสือ</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.slc2EndorserScoutPos)}</span>
            </div>

            <div className="flex space-x-2 items-baseline mb-2">
              <span className="w-12">สังกัด</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.slc2EndorserAffiliation)}</span>
              <span className="w-24 text-right">อยู่บ้านเลขที่</span>
              <span className="border-b border-dotted border-black w-24 text-center">{toThaiNumeral(docInputs.slc2EndorserAddressHouseNo)}</span>
              <span className="w-12 text-center">หมู่ที่</span>
              <span className="border-b border-dotted border-black w-16 text-center">{toThaiNumeral(docInputs.slc2EndorserAddressMoo)}</span>
              <span className="w-10 text-center">ถนน</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.slc2EndorserAddressRoad)}</span>
            </div>

            <div className="flex space-x-2 items-baseline mb-4">
              <span className="w-12">ตำบล</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.slc2EndorserAddressSubDistrict)}</span>
              <span className="w-16 text-center">อำเภอ</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.slc2EndorserAddressDistrict)}</span>
              <span className="w-16 text-center">จังหวัด</span>
              <span className="border-b border-dotted border-black flex-1 text-center">{toThaiNumeral(docInputs.slc2EndorserAddressProvince)}</span>
              <span className="w-16 text-center">โทรศัพท์</span>
              <span className="border-b border-dotted border-black w-32 text-center">{toThaiNumeral(docInputs.slc2EndorserAddressPhone)}</span>
            </div>

            <div className="mb-4 text-justify">
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;ขอรับรองว่า ข้อความที่ผู้สมัครกล่าวมาข้างต้นเป็นความจริงทุกประการ
            </div>

            <div className="flex justify-end pr-12 mb-6">
              <div className="flex flex-col items-center">
                <div className="flex space-x-2">
                  <span>ลงชื่อ</span>
                  <span className="border-b border-dotted border-black w-64 inline-block"></span>
                </div>
                <div className="mt-2">
                  <span>(</span>
                  <span className="border-b border-dotted border-black w-64 inline-block text-center">{toThaiNumeral(docInputs.endorserName)}</span>
                  <span>)</span>
                </div>
                <div className="mt-2 text-center">
                  <span className="mr-2">ตำแหน่ง</span>
                  <span>ผู้อำนวยการลูกเสือโรงเรียน / ผู้กำกับกองลูกเสือนอกโรงเรียน</span>
                </div>
              </div>
            </div>

            {/* Bottom Boxes */}
            <div className="grid grid-cols-2 gap-8 text-[10pt] leading-5">
              <div className="border border-black p-4 min-h-[120px] flex flex-col justify-between">
                <div className="text-center font-bold mb-4">ความเห็นของเจ้าหน้าที่</div>
                <div className="border-b border-dotted border-black w-full mt-2"></div>
                <div className="border-b border-dotted border-black w-full mt-4 mb-4"></div>
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="w-12">ลงชื่อ</span>
                    <span className="border-b border-dotted border-black flex-1 inline-block"></span>
                  </div>
                  <div className="flex items-center space-x-2 ml-10">
                    <span>(</span>
                    <span className="border-b border-dotted border-black flex-1 inline-block"></span>
                    <span>)</span>
                  </div>
                </div>
              </div>

              <div className="border border-black p-4 min-h-[120px]">
                <div className="text-center font-bold mb-2">ความเห็นของผู้อำนวยการส่วน/ผู้อำนวยการกลุ่ม</div>
                <div className="flex justify-center space-x-8 mb-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 border border-black"></div>
                    <span>เห็นควรตามคำร้องขอ</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 border border-black"></div>
                    <span>ไม่เห็นควร</span>
                  </div>
                </div>
                <div>
                  <div className="flex items-center space-x-2 mb-2 ml-4">
                    <span className="w-12">ลงชื่อ</span>
                    <span className="border-b border-dotted border-black w-48 inline-block"></span>
                  </div>
                  <div className="flex items-center space-x-2 ml-14">
                    <span>(</span>
                    <span className="border-b border-dotted border-black w-48 inline-block"></span>
                    <span>)</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 text-[10pt] font-bold">
              หมายเหตุ แนบหลักฐาน ๑. สำเนาบัตรประจำตัวประชาชน หรือบัตรประจำตัวเจ้าหน้าที่ของรัฐ ๒. สำเนาวุฒิทางลูกเสือ
            </div>

            {/* Red Stamp Logo */}
            <div className="absolute bottom-6 right-0 z-10 pointer-events-none" style={{ width: '4cm', height: '4cm' }}>
              <img src="/logo/logo_red.png" alt="Red Stamp" className="w-full h-full object-contain mix-blend-multiply opacity-90" />
            </div>
          </div>
        </div>
      </div>

      {/* Fee Report Hidden Templates (always rendered) */}
      <FeeReportTemplates 
        user={user} 
        docInputs={docInputs} 
        scoutPersonnelList={scoutPersonnelList} 
        scoutsList={scoutsList} 
      />
    </div>
  );
}
