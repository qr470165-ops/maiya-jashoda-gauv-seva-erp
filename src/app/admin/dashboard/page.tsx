'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

const EXPENSE_CATEGORY_META: Record<string, { code: string; label: string; bg: string; text: string; border: string }> = {
  'Fodder & Feed': { code: '01', label: 'Grass & Fodder', bg: '#dcfce7', text: '#15803d', border: '#86efac' },
  'Puja & Miscellaneous': { code: '02', label: 'Puja & Samagri', bg: '#ffedd5', text: '#c2410c', border: '#fdba74' },
  'Medical & Treatment': { code: '03', label: 'Medical & Vet', bg: '#fee2e2', text: '#b91c1c', border: '#fca5a5' },
  'Staff Salary': { code: '04', label: 'Staff Salary', bg: '#dbeafe', text: '#1e3a8a', border: '#93c5fd' },
  'Maintenance & Repairs': { code: '05', label: 'Maintenance', bg: '#fef3c7', text: '#b45309', border: '#fcd34d' },
  'Electricity & Utility': { code: '06', label: 'Electricity & Utility', bg: '#ccfbf1', text: '#0f766e', border: '#5eead4' },
};

function getCategoryMeta(cat?: string) {
  return EXPENSE_CATEGORY_META[cat || ''] || {
    code: '99',
    label: cat || 'Other',
    bg: '#f5f5f4',
    text: '#44403c',
    border: '#d6d3d1',
  };
}

type ScannedExpenseDraft = {
  date: string;
  category: string;
  title: string;
  amount: string;
  payment_mode: string;
  contributor_name: string;
  bill_number: string;
  review_status: 'Cleared' | 'Joint Decision' | 'Hold';
  review_note: string;
};

export default function AdminDashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [trustees, setTrustees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<'cattle' | 'medical' | 'gavyam' | 'inventory' | 'donations' | 'expenses' | 'staff' | 'docs' | 'reports' | 'users'>('cattle');

  const [cattleList, setCattleList] = useState<any[]>([]);
  const [showAnimalModal, setShowAnimalModal] = useState(false);
  const [editingAnimalId, setEditingAnimalId] = useState<string | null>(null);
  const [tagNumber, setTagNumber] = useState('');
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('Desi');
  const [gender, setGender] = useState('Cow');
  const [healthStatus, setHealthStatus] = useState('Healthy');
  const [locationShed, setLocationShed] = useState('Main Shelter');
  const [adoptionType, setAdoptionType] = useState('Ashram Funded');
  const [adoptionDuration, setAdoptionDuration] = useState('1 Month');
  const [sponsorName, setSponsorName] = useState('');
  const [adopterPhone, setAdopterPhone] = useState('');
  const [adoptionStartDate, setAdoptionStartDate] = useState('');
  const [adoptionEndDate, setAdoptionEndDate] = useState('');
  const [motherTag, setMotherTag] = useState('');

  const [medicalRecords, setMedicalRecords] = useState<any[]>([]);
  const [vaccinationsList, setVaccinationsList] = useState<any[]>([]);
  const [showMedicalModal, setShowMedicalModal] = useState(false);
  const [showVaccineModal, setShowVaccineModal] = useState(false);
  const [medCattleId, setMedCattleId] = useState('');
  const [condition, setCondition] = useState('');
  const [treatmentDetails, setTreatmentDetails] = useState('');
  const [vetName, setVetName] = useState('Dr. Sharma');
  const [vacCattleTag, setVacCattleTag] = useState('');
  const [vaccineType, setVaccineType] = useState('FMD (Foot & Mouth)');
  const [customVaccine, setCustomVaccine] = useState('');
  const [vacDueDate, setVacDueDate] = useState('');

  const [gavyamList, setGavyamList] = useState<any[]>([]);
  const [showGavyamModal, setShowGavyamModal] = useState(false);
  const [morningMilk, setMorningMilk] = useState('');
  const [eveningMilk, setEveningMilk] = useState('');
  const [calfMilk, setCalfMilk] = useState('');
  const [gavyamNotes, setGavyamNotes] = useState('');

  const [inventoryList, setInventoryList] = useState<any[]>([]);
  const [inventoryLogs, setInventoryLogs] = useState<any[]>([]);
  const [showItemModal, setShowItemModal] = useState(false);
  const [showStockLogModal, setShowStockLogModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [logType, setLogType] = useState<'IN' | 'OUT'>('IN');
  const [logQty, setLogQty] = useState('');
  const [logNotes, setLogNotes] = useState('');
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('Fodder');
  const [newItemQty, setNewItemQty] = useState('');
  const [newItemUnit, setNewItemUnit] = useState('Kg');
  const [newItemThreshold, setNewItemThreshold] = useState('50');

  const [donationsList, setDonationsList] = useState<any[]>([]);
  const [showDonationModal, setShowDonationModal] = useState(false);
  const [editingDonationId, setEditingDonationId] = useState<string | null>(null);
  const [receiptToPrint, setReceiptToPrint] = useState<any | null>(null);
  const [donorName, setDonorName] = useState('');
  const [donationAmount, setDonationAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [donationTxnRef, setDonationTxnRef] = useState('');
  const [donorPan, setDonorPan] = useState('');
  const [donationDate, setDonationDate] = useState('');
  const [donationCattleTag, setDonationCattleTag] = useState('');

  const [expensesList, setExpensesList] = useState<any[]>([]);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('Fodder & Feed');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expensePaymentMode, setExpensePaymentMode] = useState('Cash');
  const [expenseContributor, setExpenseContributor] = useState('');
  const [expenseTxnRef, setExpenseTxnRef] = useState('');
  const [expensePaidTo, setExpensePaidTo] = useState('');
  const [expenseBillNo, setExpenseBillNo] = useState('');
  const [expenseDate, setExpenseDate] = useState('');
  const [reviewStatus, setReviewStatus] = useState<'Cleared' | 'Joint Decision' | 'Hold'>('Cleared');
  const [reviewNote, setReviewNote] = useState('');
  const [onlyJointDecision, setOnlyJointDecision] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [scanningBill, setScanningBill] = useState(false);
  const [aiFilledNotice, setAiFilledNotice] = useState(false);
  const [scannedEntries, setScannedEntries] = useState<ScannedExpenseDraft[]>([]);
  const [savingBatch, setSavingBatch] = useState(false);

  const [staffList, setStaffList] = useState<any[]>([]);
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState('Gwala / Caretaker');
  const [staffSalary, setStaffSalary] = useState('');
  const [staffAdvance, setStaffAdvance] = useState('0');
  const [staffAdvanceNotes, setStaffAdvanceNotes] = useState('');

  const [docsList, setDocsList] = useState<any[]>([]);
  const [showDocModal, setShowDocModal] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState('12A / 80G / Legal');
  const [docNumber, setDocNumber] = useState('');
  const [docExpiry, setDocExpiry] = useState('');
  const [docUrl, setDocUrl] = useState('');

  const [userList, setUserList] = useState<any[]>([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [showResetPwModal, setShowResetPwModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserId, setNewUserId] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<'admin' | 'user'>('user');
  const [newUserModules, setNewUserModules] = useState<string[]>(['cattle', 'medical', 'gavyam', 'inventory', 'donations', 'expenses', 'staff', 'docs', 'reports']);
  const [selectedUserToEdit, setSelectedUserToEdit] = useState<any | null>(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserRole, setEditUserRole] = useState<'admin' | 'user'>('admin');
  const [editUserModules, setEditUserModules] = useState<string[]>([]);
  const [resetPwInput, setResetPwInput] = useState('');

  async function refreshProfiles(currentFallbackProfile?: any) {
    try {
      const { data: rpcJson } = await supabase.rpc('get_all_trustees');
      if (Array.isArray(rpcJson) && rpcJson.length > 0) {
        setUserList(rpcJson);
        setTrustees(rpcJson);
        return rpcJson;
      }
    } catch (e) {}

    const { data: directProfiles } = await supabase
      .from('profiles')
      .select('id, full_name, trustee_id, role, assigned_modules');

    if (directProfiles && directProfiles.length > 0) {
      setUserList(directProfiles);
      setTrustees(directProfiles);
      return directProfiles;
    }

    if (currentFallbackProfile) {
      setUserList([currentFallbackProfile]);
      setTrustees([currentFallbackProfile]);
    }
    return [];
  }

  async function loadAdminData() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      window.location.href = '/';
      return;
    }

    const emailPrefix = user.email?.split('@')[0]?.toUpperCase() || 'SUPERADMIN';
    const currentProfile = {
      id: user.id,
      full_name: user.email === 'sushanto@maiyajashoda.org' ? 'Sushanto Chakraborty' : (user.email === 'balvirgiri@maiyajashoda.org' ? 'Balvir Giri' : 'Trust Super Admin'),
      role: 'admin',
      trustee_id: emailPrefix,
      assigned_modules: ['cattle', 'medical', 'gavyam', 'inventory', 'donations', 'expenses', 'staff', 'docs', 'reports', 'users']
    };
    setProfile(currentProfile);

    await refreshProfiles(currentProfile);

    const { data: cattle } = await supabase.from('cattle').select('*').order('created_at', { ascending: false });
    setCattleList(cattle || []);

    const { data: meds } = await supabase.from('medical_records').select('*, cattle(tag_number, name, gender, health_status)').order('created_at', { ascending: false });
    setMedicalRecords(meds || []);

    const { data: vacs } = await supabase.from('vaccinations').select('*').order('due_date', { ascending: true });
    setVaccinationsList(vacs || []);

    const { data: gavs } = await supabase.from('gavyam_logs').select('*').order('log_date', { ascending: false });
    setGavyamList(gavs || []);

    const { data: inv } = await supabase.from('inventory').select('*').order('item_name', { ascending: true });
    setInventoryList(inv || []);

    const { data: invLogs } = await supabase.from('inventory_logs').select('*, inventory(item_name, unit)').order('logged_at', { ascending: false }).limit(25);
    setInventoryLogs(invLogs || []);

    const { data: dons } = await supabase.from('donations').select('*').order('id', { ascending: false });
    setDonationsList(dons || []);

    const { data: exps } = await supabase.from('expenses').select('*').order('id', { ascending: false });
    setExpensesList(exps || []);

    const { data: stf } = await supabase.from('sevadars').select('*').order('created_at', { ascending: false });
    setStaffList(stf || []);

    const { data: dcs } = await supabase.from('trust_documents').select('*').order('created_at', { ascending: false });
    setDocsList(dcs || []);

    setLoading(false);
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  function resolveCategoryFromItem(title?: string, category?: string) {
    const lowerTitle = String(title || '').toLowerCase();
    if (lowerTitle.includes('dhoop') || lowerTitle.includes('dhup') || lowerTitle.includes('puja') || lowerTitle.includes('agarbatti')) {
      return 'Puja & Miscellaneous';
    }
    if (lowerTitle.includes('grass') || lowerTitle.includes('chara') || lowerTitle.includes('bhusa') || lowerTitle.includes('fodder')) {
      return 'Fodder & Feed';
    }
    return category && EXPENSE_CATEGORY_META[category] ? category : 'Fodder & Feed';
  }

  function applySingleEntryToForm(d: any) {
    if (d.date) setExpenseDate(d.date);
    const resolvedCat = resolveCategoryFromItem(d.title, d.category);
    if (d.title) setExpenseTitle(d.title);
    setExpenseCategory(resolvedCat);
    if (d.amount) setExpenseAmount(String(d.amount));
    if (d.bill_number) setExpenseBillNo(String(d.bill_number));
    if (d.payment_mode === 'Personal Funds') {
      setExpensePaymentMode('Personal Funds');
      setExpenseContributor(d.contributor_name || 'Sushanto');
    } else if (d.payment_mode) {
      setExpensePaymentMode(d.payment_mode);
      if (d.bill_number) setExpenseTxnRef(String(d.bill_number));
    }
  }

  async function handleScanExpensePhoto(file: File | null) {
    if (!file) return;
    setScanningBill(true);
    setAiFilledNotice(false);
    setScannedEntries([]);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/parse-voucher', { method: 'POST', body: fd });
      const json = await res.json();

      const rawList = Array.isArray(json?.entries) && json.entries.length > 0
        ? json.entries
        : json?.data
          ? [json.data]
          : [];

      if (res.ok && rawList.length > 0) {
        if (rawList.length === 1) {
          applySingleEntryToForm(rawList[0]);
        } else {
          const today = new Date().toISOString().split('T')[0];
          const mapped: ScannedExpenseDraft[] = rawList.map((item: any) => ({
            date: item.date || expenseDate || today,
            category: resolveCategoryFromItem(item.title, item.category),
            title: item.title || '',
            amount: item.amount ? String(item.amount) : '',
            payment_mode: item.payment_mode || 'Personal Funds',
            contributor_name: item.contributor_name || 'Sushanto',
            bill_number: item.bill_number ? String(item.bill_number) : '',
            review_status: 'Cleared',
            review_note: '',
          }));
          setScannedEntries(mapped);
        }
        setAiFilledNotice(true);
      } else {
        alert(json?.error || 'Photo read nahi ho payi, aap manually entry kar sakte hain.');
      }
    } catch {
      alert('Scan failed. Aap manually form bhar kar save kar sakte hain.');
    } finally {
      setScanningBill(false);
    }
  }

  async function handleSaveBatchExpenses() {
    if (scannedEntries.length === 0) return;
    setSavingBatch(true);
    try {
      const payloads: any[] = [];
      for (let i = 0; i < scannedEntries.length; i++) {
        const row = scannedEntries[i];
        const amt = Number(row.amount);
        if (!row.title.trim() || !Number.isFinite(amt) || amt <= 0) {
          alert(`Entry #${i + 1} me valid title aur amount daalein.`);
          setSavingBatch(false);
          return;
        }
        const isPersonal = row.payment_mode === 'Personal Funds';
        payloads.push({
          title: row.title.trim(),
          category: resolveCategoryFromItem(row.title, row.category),
          amount: amt,
          payment_mode: isPersonal ? `Personal Funds (${row.contributor_name.trim() || 'Trustee'})` : (row.payment_mode || 'Cash'),
          transaction_ref: isPersonal ? (row.contributor_name.trim() || null) : (row.bill_number.trim() || null),
          paid_to: expensePaidTo.trim() || null,
          bill_number: row.bill_number.trim() || null,
          expense_date: row.date || new Date().toISOString().split('T')[0],
          review_status: row.review_status || 'Cleared',
          review_note: row.review_status !== 'Cleared' ? (row.review_note.trim() || null) : null,
        });
      }

      const { error } = await supabase.from('expenses').insert(payloads);
      if (error) {
        alert('Error saving batch expenses: ' + error.message);
        setSavingBatch(false);
        return;
      }

      setScannedEntries([]);
      setShowExpenseModal(false);
      setAiFilledNotice(false);
      await loadAdminData();
      alert(`${payloads.length} entries successfully save ho gayi.`);
    } finally {
      setSavingBatch(false);
    }
  }

  async function handleSaveAnimal(e: React.FormEvent) {
    e.preventDefault();
    if (!tagNumber || !name) return;
    setSubmitting(true);

    const isFundedByAshram = adoptionType === 'Ashram Funded';
    const payload: any = {
      tag_number: tagNumber.trim(),
      name: name.trim(),
      breed,
      gender,
      health_status: healthStatus,
      location_shed: adoptionType === 'Adopted & Taken Home' ? 'Adopter Home / Farm' : locationShed,
      adoption_type: adoptionType,
      adoption_duration: isFundedByAshram ? null : adoptionDuration,
      sponsor_name: isFundedByAshram ? null : (sponsorName.trim() || null),
      adopter_phone: isFundedByAshram ? null : (adopterPhone.trim() || null),
      adoption_start_date: isFundedByAshram ? null : (adoptionStartDate || null),
      adoption_end_date: isFundedByAshram ? null : (adoptionEndDate || null),
      mother_tag: motherTag.trim() || null,
    };

    let error = null;
    if (editingAnimalId) {
      const res = await supabase.from('cattle').update(payload).eq('id', editingAnimalId);
      error = res.error;
    } else {
      const res = await supabase.from('cattle').insert([payload]);
      error = res.error;
    }

    if (error) {
      alert('Error saving animal: ' + error.message);
    } else {
      setShowAnimalModal(false);
      setEditingAnimalId(null);
      setTagNumber('');
      setName('');
      setAdoptionType('Ashram Funded');
      setAdoptionDuration('1 Month');
      setSponsorName('');
      setAdopterPhone('');
      setAdoptionStartDate('');
      setAdoptionEndDate('');
      setMotherTag('');
      await loadAdminData();
    }
    setSubmitting(false);
  }

  async function handleDeleteAnimal(item: any) {
    if (!window.confirm(`Kya aap "${item.name}" (${item.tag_number}) ko remove karna chahte hain?`)) return;
    await supabase.from('cattle').delete().eq('id', item.id);
    await loadAdminData();
  }

  async function handleSaveMedical(e: React.FormEvent) {
    e.preventDefault();
    if (!medCattleId || !condition) return;
    setSubmitting(true);

    await supabase.from('medical_records').insert([{
      cattle_id: medCattleId,
      condition: condition.trim(),
      treatment_details: treatmentDetails.trim(),
      vet_name: vetName.trim(),
      status: 'Ongoing',
    }]);

    await supabase.from('cattle').update({ health_status: 'Under Treatment' }).eq('id', medCattleId);

    setShowMedicalModal(false);
    setCondition('');
    setTreatmentDetails('');
    await loadAdminData();
    setSubmitting(false);
  }

  async function handleDeleteMedical(id: string) {
    if (!window.confirm('Kya aap is medical entry ko delete karna chahte hain?')) return;
    await supabase.from('medical_records').delete().eq('id', id);
    await loadAdminData();
  }

  async function handleMarkRecovered(rec: any) {
    await supabase.from('medical_records').update({ status: 'Recovered' }).eq('id', rec.id);
    await supabase.from('cattle').update({ health_status: 'Healthy' }).eq('id', rec.cattle_id);
    await loadAdminData();
  }

  async function handleSaveVaccine(e: React.FormEvent) {
    e.preventDefault();
    if (!vacCattleTag || !vacDueDate) return;
    setSubmitting(true);

    const finalVaccineType = vaccineType === 'Other (Manual)' ? customVaccine.trim() : vaccineType;

    const { error } = await supabase.from('vaccinations').insert([{
      cattle_tag: vacCattleTag.trim(),
      vaccine_type: finalVaccineType,
      due_date: vacDueDate,
      status: 'Pending'
    }]);

    if (error) {
      alert('Error: ' + error.message);
    } else {
      setShowVaccineModal(false);
      setVacCattleTag('');
      setCustomVaccine('');
      setVacDueDate('');
      await loadAdminData();
    }
    setSubmitting(false);
  }

  async function handleDeleteVaccine(id: string) {
    if (!window.confirm('Kya aap is vaccine schedule ko delete karna chahte hain?')) return;
    await supabase.from('vaccinations').delete().eq('id', id);
    await loadAdminData();
  }

  async function handleCompleteVaccine(v: any) {
    await supabase.from('vaccinations').update({ status: 'Completed' }).eq('id', v.id);
    await loadAdminData();
  }

  async function handleSaveGavyam(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    await supabase.from('gavyam_logs').insert([{
      morning_milk: Number(morningMilk) || 0,
      evening_milk: Number(eveningMilk) || 0,
      calf_consumption: Number(calfMilk) || 0,
      notes: gavyamNotes.trim() || null
    }]);
    setShowGavyamModal(false);
    setMorningMilk('');
    setEveningMilk('');
    setCalfMilk('');
    setGavyamNotes('');
    await loadAdminData();
    setSubmitting(false);
  }

  async function handleSaveNewItem(e: React.FormEvent) {
    e.preventDefault();
    if (!newItemName) return;
    setSubmitting(true);
    const initialStock = Number(newItemQty) || 0;

    const { data: ins } = await supabase.from('inventory').insert([{
      item_name: newItemName.trim(),
      category: newItemCategory,
      quantity: initialStock,
      unit: newItemUnit.trim(),
      min_alert_threshold: Number(newItemThreshold) || 20,
    }]).select().single();

    if (ins && initialStock > 0) {
      await supabase.from('inventory_logs').insert([{
        item_id: ins.id,
        change_type: 'IN',
        quantity: initialStock,
        notes: 'Initial opening stock',
      }]);
    }
    setNewItemName('');
    setNewItemQty('');
    setShowItemModal(false);
    await loadAdminData();
    setSubmitting(false);
  }

  async function handleSaveStockLog(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedItem || !logQty) return;
    const amount = Number(logQty);
    setSubmitting(true);

    const newQty = logType === 'IN' ? Number(selectedItem.quantity) + amount : Math.max(0, Number(selectedItem.quantity) - amount);
    await supabase.from('inventory').update({ quantity: newQty, last_updated: new Date().toISOString() }).eq('id', selectedItem.id);
    await supabase.from('inventory_logs').insert([{
      item_id: selectedItem.id,
      change_type: logType,
      quantity: amount,
      notes: logNotes.trim(),
    }]);

    setShowStockLogModal(false);
    setLogQty('');
    setLogNotes('');
    await loadAdminData();
    setSubmitting(false);
  }

  async function handleSaveDonation(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(donationAmount);
    if (!donorName || isNaN(amt) || amt <= 0) return;
    setSubmitting(true);

    const receipt = editingDonationId ? receiptToPrint?.receipt_number : `MJGST-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const animalTagLabel = donationCattleTag ? ` | Gau-Dattak Animal: ${donationCattleTag}` : '';

    const payload: any = {
      donor_name: donorName.trim(),
      amount: amt,
      payment_mode: paymentMode,
      transaction_ref: paymentMode !== 'Cash' ? donationTxnRef.trim() : null,
      receipt_number: receipt,
      cattle_tag: donationCattleTag || null,
      purpose: `General Gau Seva${animalTagLabel} | PAN: ${donorPan ? donorPan.toUpperCase() : 'N/A'} (12A & 80G Certified)`,
      donation_date: donationDate || new Date().toISOString().split('T')[0]
    };

    let error = null;
    if (editingDonationId) {
      const res = await supabase.from('donations').update(payload).eq('id', editingDonationId);
      error = res.error;
    } else {
      const res = await supabase.from('donations').insert([payload]);
      error = res.error;
    }

    if (error) {
      alert('Error saving donation: ' + error.message);
    } else {
      setShowDonationModal(false);
      setEditingDonationId(null);
      setDonorName('');
      setDonationAmount('');
      setDonationTxnRef('');
      setDonorPan('');
      setDonationDate('');
      setDonationCattleTag('');
      setPaymentMode('Cash');
      await loadAdminData();
    }
    setSubmitting(false);
  }

  async function handleDeleteDonation(id: string) {
    if (!window.confirm('Kya aap is donation entry ko delete karna chahte hain?')) return;
    await supabase.from('donations').delete().eq('id', id);
    await loadAdminData();
  }

  function handleExportDonationsCSV() {
    const headers = ['Receipt_No,Donor_Name,Amount_INR,Payment_Mode,Reference,Animal_Tag,Details_PAN_80G,Date'];
    const rows = donationsList.map(d =>
      `"${d.receipt_number}","${d.donor_name}",${d.amount},"${d.payment_mode}","${d.transaction_ref || ''}","${d.cattle_tag || ''}","${(d.purpose || '').replace(/"/g, '""')}","${d.donation_date || d.created_at?.split('T')[0] || ''}"`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Maiya_Jashoda_80G_Donations_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async function handleSaveExpense(e: React.FormEvent) {
    e.preventDefault();
    if (scannedEntries.length > 1) {
      await handleSaveBatchExpenses();
      return;
    }
    const amt = Number(expenseAmount);
    if (!expenseTitle || isNaN(amt) || amt <= 0) return;
    setSubmitting(true);

    const isPersonal = expensePaymentMode === 'Personal Funds';
    const finalMode = isPersonal
      ? `Personal Funds (${expenseContributor.trim() || 'Trustee'})`
      : expensePaymentMode;

    const payload: any = {
      title: expenseTitle.trim(),
      category: expenseCategory,
      amount: amt,
      payment_mode: finalMode,
      transaction_ref: isPersonal
        ? (expenseContributor.trim() || null)
        : (expensePaymentMode !== 'Cash' ? expenseTxnRef.trim() : null),
      paid_to: expensePaidTo.trim(),
      bill_number: expenseBillNo.trim() || null,
      expense_date: expenseDate || new Date().toISOString().split('T')[0],
      review_status: reviewStatus,
      review_note: reviewStatus !== 'Cleared' ? (reviewNote.trim() || null) : null,
    };

    let error = null;
    if (editingExpenseId) {
      const res = await supabase.from('expenses').update(payload).eq('id', editingExpenseId);
      error = res.error;
    } else {
      const res = await supabase.from('expenses').insert([payload]);
      error = res.error;
    }

    if (error) {
      alert('Error saving expense: ' + error.message);
    } else {
      setShowExpenseModal(false);
      setEditingExpenseId(null);
      setExpenseTitle('');
      setExpenseAmount('');
      setExpenseCategory('Fodder & Feed');
      setExpenseDate('');
      setExpenseContributor('');
      setExpenseTxnRef('');
      setExpensePaidTo('');
      setExpenseBillNo('');
      setExpensePaymentMode('Cash');
      setReviewStatus('Cleared');
      setReviewNote('');
      setAiFilledNotice(false);
      setScannedEntries([]);
      await loadAdminData();
    }
    setSubmitting(false);
  }

  async function handleDeleteExpense(id: string) {
    if (!window.confirm('Kya aap is expense record ko delete karna chahte hain?')) return;
    await supabase.from('expenses').delete().eq('id', id);
    await loadAdminData();
  }

  async function handleSaveStaff(e: React.FormEvent) {
    e.preventDefault();
    if (!staffName || !staffSalary) return;
    setSubmitting(true);

    const payload = {
      full_name: staffName.trim(),
      role: staffRole,
      monthly_salary: Number(staffSalary) || 0,
      advance_taken: Number(staffAdvance) || 0,
      advance_notes: staffAdvanceNotes.trim() || null,
      status: 'Active'
    };

    let error = null;
    if (editingStaffId) {
      const res = await supabase.from('sevadars').update(payload).eq('id', editingStaffId);
      error = res.error;
    } else {
      const res = await supabase.from('sevadars').insert([payload]);
      error = res.error;
    }

    if (error) {
      alert('Error saving sevadar: ' + error.message);
    } else {
      setShowStaffModal(false);
      setEditingStaffId(null);
      setStaffName('');
      setStaffRole('Gwala / Caretaker');
      setStaffSalary('');
      setStaffAdvance('0');
      setStaffAdvanceNotes('');
      await loadAdminData();
    }
    setSubmitting(false);
  }

  async function handleDeleteStaff(id: string) {
    if (!window.confirm('Kya aap is sevadar ko delete karna chahte hain?')) return;
    await supabase.from('sevadars').delete().eq('id', id);
    await loadAdminData();
  }

  async function handleSaveDoc(e: React.FormEvent) {
    e.preventDefault();
    if (!docTitle) return;
    setSubmitting(true);

    const { error } = await supabase.from('trust_documents').insert([{
      doc_title: docTitle.trim(),
      category: docCategory,
      doc_number: docNumber.trim() || null,
      expiry_date: docExpiry || null,
      file_url: docUrl.trim() || null
    }]);

    if (error) {
      alert('Error saving document: ' + error.message);
    } else {
      setShowDocModal(false);
      setDocTitle('');
      setDocNumber('');
      setDocExpiry('');
      setDocUrl('');
      await loadAdminData();
    }
    setSubmitting(false);
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    const cleanUserId = newUserId.trim();
    if (!newUserName.trim() || !cleanUserId || !newUserPassword.trim()) return;
    setSubmitting(true);

    const { data: res, error: rpcError } = await supabase.rpc('admin_create_user', {
      new_username: newUserName.trim(),
      new_user_id: cleanUserId,
      new_password: newUserPassword.trim(),
      new_role: newUserRole,
      new_modules: newUserModules
    });

    if (rpcError || (res && !res.success)) {
      alert('Error: ' + (rpcError?.message || res?.error));
      setSubmitting(false);
      return;
    }

    setShowUserModal(false);
    setNewUserName('');
    setNewUserId('');
    setNewUserPassword('');
    await refreshProfiles(profile);
    setSubmitting(false);
    alert(`User ID "${cleanUserId.toUpperCase()}" successfully create ho gaya!`);
  }

  function handleOpenEditUser(u: any) {
    setSelectedUserToEdit(u);
    setEditUserName(u.full_name || '');
    setEditUserRole(u.role === 'super_admin' || u.role === 'admin' ? 'admin' : 'user');
    setEditUserModules(u.assigned_modules || ['cattle', 'medical', 'gavyam', 'inventory', 'donations', 'expenses', 'staff', 'docs', 'reports']);
    setShowEditUserModal(true);
  }

  async function handleSaveEditUser(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedUserToEdit || !editUserName.trim()) return;
    setSubmitting(true);

    await supabase.rpc('admin_update_profile', {
      target_profile_id: selectedUserToEdit.id,
      new_name: editUserName.trim(),
      new_role: editUserRole,
      new_modules: editUserModules
    });

    setShowEditUserModal(false);
    await refreshProfiles(profile);
    setSubmitting(false);
  }

  async function handleSaveResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedUserToEdit || !resetPwInput.trim()) return;
    setSubmitting(true);

    await supabase.rpc('admin_reset_password', {
      target_user_id: selectedUserToEdit.trustee_id,
      new_password: resetPwInput.trim()
    });

    setShowResetPwModal(false);
    setResetPwInput('');
    setSubmitting(false);
    alert('Password reset successfully!');
  }

  function handlePrintReceipt(rec: any) {
    const printWin = window.open('', '_blank', 'width=800,height=650');
    if (!printWin) {
      window.print();
      return;
    }
    printWin.document.write(`
      <html>
        <head>
          <title>80G Receipt - ${rec.receipt_number}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 30px; color: #1c1917; }
            .box { border: 2px solid #b45309; border-radius: 12px; padding: 24px; max-width: 650px; margin: auto; }
            h2 { text-align: center; color: #b45309; margin: 0 0 6px; }
            p.sub { text-align: center; font-size: 12px; color: #57534e; margin: 0 0 16px; }
            hr { border: none; border-top: 1px solid #e7e5e4; margin: 16px 0; }
            .row { margin: 8px 0; font-size: 14px; }
            .footer { margin-top: 28px; display: flex; justify-content: space-between; font-size: 12px; color: #57534e; }
          </style>
        </head>
        <body>
          <div class="box">
            <h2>MAIYA JASHODA GAUV SEVA TRUST</h2>
            <p class="sub">Reg. No. E/24938/Ahmedabad &bull; Hansol, Ahmedabad, Gujarat</p>
            <hr />
            <div class="row"><strong>Receipt No:</strong> ${rec.receipt_number}</div>
            <div class="row"><strong>Date:</strong> ${rec.donation_date || rec.created_at?.split('T')[0] || '—'}</div>
            <div class="row"><strong>Donor Name:</strong> ${rec.donor_name}</div>
            <div class="row"><strong>Amount Received:</strong> ₹${Number(rec.amount).toLocaleString('en-IN')}/-</div>
            <div class="row"><strong>Payment Mode:</strong> ${rec.payment_mode} ${rec.transaction_ref ? `(${rec.transaction_ref})` : ''}</div>
            ${rec.cattle_tag ? `<div class="row"><strong>Gau-Dattak Animal Tag:</strong> ${rec.cattle_tag}</div>` : ''}
            <div class="row"><strong>Purpose & 80G Details:</strong> ${rec.purpose || 'General Gau Seva'}</div>
            <div class="footer">
              <span>Thank you for your Gau Seva!</span>
              <span>Authorized Signatory</span>
            </div>
          </div>
          <script>window.onload = function() { window.print(); window.close(); };</script>
        </body>
      </html>
    `);
    printWin.document.close();
  }

  const sickAnimals = cattleList.filter(c => c.health_status === 'Under Treatment' || c.health_status === 'Critical');
  const ashramFundedCount = cattleList.filter(c => !c.adoption_type || c.adoption_type === 'Ashram Funded').length;
  const sponsoredCount = cattleList.filter(c => c.adoption_type === 'In-Ashram Gau-Dattak').length;
  const takenHomeCount = cattleList.filter(c => c.adoption_type === 'Adopted & Taken Home').length;

  const lowStockCount = inventoryList.filter(i => Number(i.quantity) <= Number(i.min_alert_threshold)).length;
  const totalDonations = donationsList.reduce((s, d) => s + Number(d.amount || 0), 0);
  const totalExpenses = expensesList.reduce((s, e) => s + Number(e.amount || 0), 0);

  const personalExpenses = expensesList.filter(e => e.payment_mode?.startsWith('Personal Funds')).reduce((s, e) => s + Number(e.amount || 0), 0);
  const bankExpenses = totalExpenses - personalExpenses;
  const trustBankBalance = totalDonations - bankExpenses;
  const jointDecisionCount = expensesList.filter(e => e.review_status === 'Joint Decision').length;

  const filteredExpenses = expensesList.filter(e => {
    if (onlyJointDecision && e.review_status !== 'Joint Decision') return false;
    if (categoryFilter !== 'ALL' && e.category !== categoryFilter) return false;
    return true;
  });

  const categoryTotals: Record<string, number> = {};
  expensesList.forEach(e => {
    const cat = e.category || 'Other';
    categoryTotals[cat] = (categoryTotals[cat] || 0) + Number(e.amount || 0);
  });

  const pieColors = ['#b45309', '#15803d', '#1e3a8a', '#c2410c', '#7c3aed', '#0d9488'];
  const categoryEntries = Object.entries(categoryTotals);
  let cumulativePercent = 0;
  const pieStops = categoryEntries.map(([_, amt], idx) => {
    const pct = totalExpenses > 0 ? (amt / totalExpenses) * 100 : 0;
    const start = cumulativePercent;
    cumulativePercent += pct;
    return `${pieColors[idx % pieColors.length]} ${start.toFixed(1)}% ${cumulativePercent.toFixed(1)}%`;
  });
  const pieGradient = pieStops.length > 0 ? `conic-gradient(${pieStops.join(', ')})` : 'conic-gradient(#e7e5e4 0% 100%)';

  const pendingVaccines = vaccinationsList.filter(v => v.status === 'Pending').length;
  const sickCattleList = cattleList.filter(c => c.health_status === 'Under Treatment' || c.health_status === 'Critical');
  const activeCatMeta = getCategoryMeta(expenseCategory);
  const batchTotal = scannedEntries.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  if (loading) {
    return (
      <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f4', fontFamily: 'sans-serif' }}>
        <p style={{ color: '#57534e', fontSize: '1.1rem', fontWeight: 600 }}>Loading Super Admin ERP Portal...</p>
      </main>
    );
  }

  return (
    <main style={{ minHeight: '100vh', backgroundColor: '#f5f5f4', padding: '1.25rem', fontFamily: 'sans-serif' }}>
      <header style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1rem', borderBottom: '1px solid #e7e5e4', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '2.25rem' }}>🐄</span>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1c1917', margin: 0 }}>
              Maiya Jashoda Gauv Seva Trust
            </h1>
            <p style={{ fontSize: '0.75rem', color: '#b45309', fontWeight: 700, textTransform: 'uppercase', margin: '0.15rem 0 0' }}>
              {profile?.full_name} &bull; ROLE: SUPER ADMIN &bull; ID: {profile?.trustee_id}
            </p>
          </div>
        </div>

        <button
          onClick={async () => { await supabase.auth.signOut(); window.location.href = '/'; }}
          style={{ padding: '0.5rem 0.85rem', backgroundColor: '#e7e5e4', color: '#292524', fontWeight: 600, fontSize: '0.85rem', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
        >
          Sign Out
        </button>
      </header>

      <div style={{ maxWidth: '1280px', margin: '1.25rem auto 0', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.45rem', borderBottom: '2px solid #e7e5e4', paddingBottom: '0.5rem', flexWrap: 'wrap', overflowX: 'auto' }}>
          <button onClick={() => setActiveTab('cattle')} style={{ padding: '0.5rem 0.9rem', borderRadius: '8px', border: 'none', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', backgroundColor: activeTab === 'cattle' ? '#b45309' : '#e7e5e4', color: activeTab === 'cattle' ? '#fff' : '#44403c', whiteSpace: 'nowrap' }}>
            🐄 Animal & Dattak ({cattleList.length})
          </button>
          <button onClick={() => setActiveTab('medical')} style={{ padding: '0.5rem 0.9rem', borderRadius: '8px', border: 'none', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', backgroundColor: activeTab === 'medical' ? '#b45309' : '#e7e5e4', color: activeTab === 'medical' ? '#fff' : '#44403c', whiteSpace: 'nowrap' }}>
            🩺 Medical & Vaccine ({sickAnimals.length + pendingVaccines})
          </button>
          <button onClick={() => setActiveTab('gavyam')} style={{ padding: '0.5rem 0.9rem', borderRadius: '8px', border: 'none', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', backgroundColor: activeTab === 'gavyam' ? '#b45309' : '#e7e5e4', color: activeTab === 'gavyam' ? '#fff' : '#44403c', whiteSpace: 'nowrap' }}>
            🥛 Doodh & Gavyam ({gavyamList.length})
          </button>
          <button onClick={() => setActiveTab('inventory')} style={{ padding: '0.5rem 0.9rem', borderRadius: '8px', border: 'none', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', backgroundColor: activeTab === 'inventory' ? '#b45309' : '#e7e5e4', color: activeTab === 'inventory' ? '#fff' : '#44403c', whiteSpace: 'nowrap' }}>
            🌾 Chara & Stock {lowStockCount > 0 && `(⚠️ ${lowStockCount})`}
          </button>
          <button onClick={() => setActiveTab('donations')} style={{ padding: '0.5rem 0.9rem', borderRadius: '8px', border: 'none', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', backgroundColor: activeTab === 'donations' ? '#b45309' : '#e7e5e4', color: activeTab === 'donations' ? '#fff' : '#44403c', whiteSpace: 'nowrap' }}>
            🙏 Donations 80G (₹{totalDonations.toLocaleString('en-IN')})
          </button>
          <button onClick={() => setActiveTab('expenses')} style={{ padding: '0.5rem 0.9rem', borderRadius: '8px', border: 'none', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', backgroundColor: activeTab === 'expenses' ? '#b45309' : '#e7e5e4', color: activeTab === 'expenses' ? '#fff' : '#44403c', whiteSpace: 'nowrap' }}>
            🧾 Expenses (₹{totalExpenses.toLocaleString('en-IN')}){jointDecisionCount > 0 ? ` • 🟡 ${jointDecisionCount}` : ''}
          </button>
          <button onClick={() => setActiveTab('staff')} style={{ padding: '0.5rem 0.9rem', borderRadius: '8px', border: 'none', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', backgroundColor: activeTab === 'staff' ? '#b45309' : '#e7e5e4', color: activeTab === 'staff' ? '#fff' : '#44403c', whiteSpace: 'nowrap' }}>
            👷 Sevadar & Salary ({staffList.length})
          </button>
          <button onClick={() => setActiveTab('docs')} style={{ padding: '0.5rem 0.9rem', borderRadius: '8px', border: 'none', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', backgroundColor: activeTab === 'docs' ? '#b45309' : '#e7e5e4', color: activeTab === 'docs' ? '#fff' : '#44403c', whiteSpace: 'nowrap' }}>
            📁 Document Vault ({docsList.length})
          </button>
          <button onClick={() => setActiveTab('reports')} style={{ padding: '0.5rem 0.9rem', borderRadius: '8px', border: 'none', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', backgroundColor: activeTab === 'reports' ? '#b45309' : '#e7e5e4', color: activeTab === 'reports' ? '#fff' : '#44403c', whiteSpace: 'nowrap' }}>
            📊 Reports & Analytics
          </button>
          <button onClick={() => setActiveTab('users')} style={{ padding: '0.5rem 0.9rem', borderRadius: '8px', border: 'none', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', backgroundColor: activeTab === 'users' ? '#1e3a8a' : '#dbeafe', color: activeTab === 'users' ? '#fff' : '#1e40af', whiteSpace: 'nowrap' }}>
            👥 User Management ({userList.length})
          </button>
        </div>

        {activeTab === 'cattle' && (
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.25rem', border: '1px solid #e7e5e4' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>Gau-Vansh Registry & Gau-Dattak (Adoption)</h2>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#57534e', fontWeight: 600 }}>
                  Ashram Funded: {ashramFundedCount} &bull; In-Ashram Sponsored: {sponsoredCount} &bull; Taken Home: {takenHomeCount}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingAnimalId(null);
                  setTagNumber('');
                  setName('');
                  setGender('Cow');
                  setLocationShed('Main Shelter');
                  setHealthStatus('Healthy');
                  setAdoptionType('Ashram Funded');
                  setAdoptionDuration('1 Month');
                  setSponsorName('');
                  setAdopterPhone('');
                  setAdoptionStartDate('');
                  setAdoptionEndDate('');
                  setMotherTag('');
                  setShowAnimalModal(true);
                }}
                style={{ backgroundColor: '#b45309', color: '#ffffff', fontWeight: 600, fontSize: '0.85rem', padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', cursor: 'pointer' }}
              >
                + Enroll New Animal
              </button>
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e7e5e4', color: '#78716c' }}>
                    <th style={{ padding: '0.6rem' }}>Tag ID</th>
                    <th style={{ padding: '0.6rem' }}>Name & Lineage</th>
                    <th style={{ padding: '0.6rem' }}>Category & Shed</th>
                    <th style={{ padding: '0.6rem' }}>Adoption / Funding Status</th>
                    <th style={{ padding: '0.6rem' }}>Health Status</th>
                    <th style={{ padding: '0.6rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cattleList.map(item => {
                    const animalDonTotal = donationsList
                      .filter(d => d.cattle_tag === item.tag_number)
                      .reduce((sum, d) => sum + Number(d.amount || 0), 0);
                    const adType = item.adoption_type || (item.sponsor_name ? 'In-Ashram Gau-Dattak' : 'Ashram Funded');

                    return (
                      <tr key={item.id} style={{ borderBottom: '1px solid #f5f5f4' }}>
                        <td style={{ padding: '0.6rem', fontWeight: 700, color: '#b45309' }}>{item.tag_number}</td>
                        <td style={{ padding: '0.6rem', fontWeight: 600 }}>
                          {item.name}
                          {item.mother_tag && <span style={{ display: 'block', fontSize: '0.7rem', color: '#78716c' }}>Mother: {item.mother_tag}</span>}
                        </td>
                        <td style={{ padding: '0.6rem' }}>
                          {item.gender}
                          <span style={{ display: 'block', fontSize: '0.72rem', color: '#78716c' }}>{item.location_shed}</span>
                        </td>
                        <td style={{ padding: '0.6rem' }}>
                          {adType === 'Ashram Funded' ? (
                            <span style={{ backgroundColor: '#f5f5f4', color: '#57534e', padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>
                              🏠 Ashram Funded
                            </span>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                              <span style={{ backgroundColor: adType === 'Adopted & Taken Home' ? '#dbeafe' : '#fef3c7', color: adType === 'Adopted & Taken Home' ? '#1e40af' : '#92400e', padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700, width: 'fit-content' }}>
                                {adType === 'Adopted & Taken Home' ? '🏡 Taken Home' : '🤝 Sponsored'} • {item.sponsor_name}
                              </span>
                              <span style={{ fontSize: '0.72rem', color: '#57534e' }}>
                                Plan: <strong>{item.adoption_duration || 'Active'}</strong>
                                {item.adoption_end_date ? ` (Till: ${item.adoption_end_date})` : ''}
                                {item.adopter_phone ? ` • 📞 ${item.adopter_phone}` : ''}
                              </span>
                              {animalDonTotal > 0 && (
                                <span style={{ fontSize: '0.72rem', color: '#15803d', fontWeight: 700 }}>
                                  💰 Daan Received: ₹{animalDonTotal.toLocaleString('en-IN')}
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '0.6rem' }}>
                          <span style={{ padding: '0.2rem 0.5rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: item.health_status === 'Healthy' ? '#dcfce7' : '#fee2e2', color: item.health_status === 'Healthy' ? '#15803d' : '#b91c1c' }}>
                            {item.health_status}
                          </span>
                        </td>
                        <td style={{ padding: '0.6rem', textAlign: 'right' }}>
                          <button onClick={() => {
                            setEditingAnimalId(item.id);
                            setTagNumber(item.tag_number);
                            setName(item.name);
                            setGender(item.gender);
                            setLocationShed(item.location_shed);
                            setHealthStatus(item.health_status);
                            setAdoptionType(item.adoption_type || (item.sponsor_name ? 'In-Ashram Gau-Dattak' : 'Ashram Funded'));
                            setAdoptionDuration(item.adoption_duration || '1 Month');
                            setSponsorName(item.sponsor_name || '');
                            setAdopterPhone(item.adopter_phone || '');
                            setAdoptionStartDate(item.adoption_start_date || '');
                            setAdoptionEndDate(item.adoption_end_date || '');
                            setMotherTag(item.mother_tag || '');
                            setShowAnimalModal(true);
                          }} style={{ marginRight: '0.4rem', padding: '0.25rem 0.5rem', fontSize: '0.75rem', borderRadius: '4px', border: '1px solid #d6d3d1', cursor: 'pointer' }}>Edit</button>
                          <button onClick={() => handleDeleteAnimal(item)} style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', borderRadius: '4px', border: '1px solid #fecaca', backgroundColor: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}>Delete</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="block md:hidden" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
              {cattleList.map(item => {
                const animalDonTotal = donationsList
                  .filter(d => d.cattle_tag === item.tag_number)
                  .reduce((sum, d) => sum + Number(d.amount || 0), 0);
                const adType = item.adoption_type || (item.sponsor_name ? 'In-Ashram Gau-Dattak' : 'Ashram Funded');

                return (
                  <div key={item.id} style={{ backgroundColor: '#fafaf9', border: '1px solid #e7e5e4', borderRadius: '12px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 800, color: '#b45309', fontSize: '0.95rem' }}>{item.tag_number} - {item.name}</span>
                      <span style={{ padding: '0.2rem 0.5rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: 600, backgroundColor: item.health_status === 'Healthy' ? '#dcfce7' : '#fee2e2', color: item.health_status === 'Healthy' ? '#15803d' : '#b91c1c' }}>
                        {item.health_status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#44403c', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.25rem' }}>
                      <div><strong>Category:</strong> {item.gender}</div>
                      <div><strong>Shed:</strong> {item.location_shed}</div>
                      <div style={{ gridColumn: 'span 2' }}><strong>Status:</strong> {adType}</div>
                      {adType !== 'Ashram Funded' && (
                        <>
                          <div style={{ gridColumn: 'span 2' }}><strong>Sponsor/Adopter:</strong> {item.sponsor_name} ({item.adoption_duration})</div>
                          {item.adoption_end_date && <div style={{ gridColumn: 'span 2' }}><strong>Valid Till:</strong> {item.adoption_end_date}</div>}
                          {animalDonTotal > 0 && <div style={{ gridColumn: 'span 2', color: '#15803d', fontWeight: 700 }}>Daan Received: ₹{animalDonTotal.toLocaleString('en-IN')}</div>}
                        </>
                      )}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid #e7e5e4' }}>
                      <button onClick={() => {
                        setEditingAnimalId(item.id);
                        setTagNumber(item.tag_number);
                        setName(item.name);
                        setGender(item.gender);
                        setLocationShed(item.location_shed);
                        setHealthStatus(item.health_status);
                        setAdoptionType(item.adoption_type || (item.sponsor_name ? 'In-Ashram Gau-Dattak' : 'Ashram Funded'));
                        setAdoptionDuration(item.adoption_duration || '1 Month');
                        setSponsorName(item.sponsor_name || '');
                        setAdopterPhone(item.adopter_phone || '');
                        setAdoptionStartDate(item.adoption_start_date || '');
                        setAdoptionEndDate(item.adoption_end_date || '');
                        setMotherTag(item.mother_tag || '');
                        setShowAnimalModal(true);
                      }} style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', borderRadius: '6px', border: '1px solid #d6d3d1', background: '#fff', cursor: 'pointer' }}>Edit</button>
                      <button onClick={() => handleDeleteAnimal(item)} style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', borderRadius: '6px', border: '1px solid #fecaca', backgroundColor: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}>Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'medical' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.25rem', border: '1px solid #e7e5e4', overflowX: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>Chikitsa & Ongoing Treatments</h2>
                  <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: '#78716c' }}>Showing only sick or under-treatment animals</p>
                </div>
                <button type="button" onClick={() => setShowMedicalModal(true)} style={{ backgroundColor: '#b45309', color: '#ffffff', fontWeight: 600, fontSize: '0.85rem', padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                  + New Treatment Entry
                </button>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e7e5e4', color: '#78716c' }}>
                    <th style={{ padding: '0.6rem' }}>Animal</th>
                    <th style={{ padding: '0.6rem' }}>Diagnosis</th>
                    <th style={{ padding: '0.6rem' }}>Treatment & Medicines</th>
                    <th style={{ padding: '0.6rem' }}>Doctor</th>
                    <th style={{ padding: '0.6rem' }}>Status</th>
                    <th style={{ padding: '0.6rem', textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {medicalRecords.map(m => (
                    <tr key={m.id} style={{ borderBottom: '1px solid #f5f5f4' }}>
                      <td style={{ padding: '0.6rem', fontWeight: 700, color: '#b45309' }}>{m.cattle?.tag_number} ({m.cattle?.name})</td>
                      <td style={{ padding: '0.6rem', fontWeight: 600 }}>{m.condition}</td>
                      <td style={{ padding: '0.6rem' }}>{m.treatment_details || '—'}</td>
                      <td style={{ padding: '0.6rem' }}>{m.vet_name}</td>
                      <td style={{ padding: '0.6rem' }}>{m.status}</td>
                      <td style={{ padding: '0.6rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        {m.status !== 'Recovered' ? (
                          <button onClick={() => handleMarkRecovered(m)} style={{ padding: '0.25rem 0.55rem', fontSize: '0.75rem', borderRadius: '4px', border: '1px solid #86efac', backgroundColor: '#f0fdf4', color: '#15803d', fontWeight: 700, cursor: 'pointer' }}>Mark Cured</button>
                        ) : <span style={{ fontSize: '0.75rem', color: '#15803d', fontWeight: 700 }}>✓ Healthy</span>}
                        <button onClick={() => handleDeleteMedical(m.id)} style={{ marginLeft: '0.4rem', padding: '0.25rem 0.5rem', fontSize: '0.75rem', borderRadius: '4px', border: '1px solid #fecaca', backgroundColor: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}>🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.25rem', border: '1px solid #e7e5e4', overflowX: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>💉 Vaccination & Deworming Schedule</h2>
                  <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: '#78716c' }}>Applicable for all animals anytime</p>
                </div>
                <button type="button" onClick={() => setShowVaccineModal(true)} style={{ backgroundColor: '#15803d', color: '#ffffff', fontWeight: 600, fontSize: '0.85rem', padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                  + Schedule Vaccine
                </button>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e7e5e4', color: '#78716c' }}>
                    <th style={{ padding: '0.6rem' }}>Animal Tag</th>
                    <th style={{ padding: '0.6rem' }}>Vaccine / Dose Type</th>
                    <th style={{ padding: '0.6rem' }}>Due Date</th>
                    <th style={{ padding: '0.6rem' }}>Status</th>
                    <th style={{ padding: '0.6rem', textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {vaccinationsList.map(v => (
                    <tr key={v.id} style={{ borderBottom: '1px solid #f5f5f4' }}>
                      <td style={{ padding: '0.6rem', fontWeight: 700, color: '#b45309' }}>{v.cattle_tag}</td>
                      <td style={{ padding: '0.6rem', fontWeight: 600 }}>{v.vaccine_type}</td>
                      <td style={{ padding: '0.6rem' }}>{v.due_date}</td>
                      <td style={{ padding: '0.6rem' }}>{v.status}</td>
                      <td style={{ padding: '0.6rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        {v.status === 'Pending' ? (
                          <button onClick={() => handleCompleteVaccine(v)} style={{ padding: '0.25rem 0.55rem', fontSize: '0.75rem', borderRadius: '4px', border: '1px solid #86efac', backgroundColor: '#f0fdf4', color: '#15803d', fontWeight: 700, cursor: 'pointer' }}>Done</button>
                        ) : <span style={{ fontSize: '0.75rem', color: '#15803d', fontWeight: 700 }}>✓ Done</span>}
                        <button onClick={() => handleDeleteVaccine(v.id)} style={{ marginLeft: '0.4rem', padding: '0.25rem 0.5rem', fontSize: '0.75rem', borderRadius: '4px', border: '1px solid #fecaca', backgroundColor: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}>🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'gavyam' && (
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.25rem', border: '1px solid #e7e5e4', overflowX: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>🥛 Daily Doodh Sankalan & Panchgavya Log</h2>
              </div>
              <button type="button" onClick={() => setShowGavyamModal(true)} style={{ backgroundColor: '#b45309', color: '#ffffff', fontWeight: 600, fontSize: '0.85rem', padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                + Log Milk Yield
              </button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e7e5e4', color: '#78716c' }}>
                  <th style={{ padding: '0.6rem' }}>Date</th>
                  <th style={{ padding: '0.6rem' }}>Morning</th>
                  <th style={{ padding: '0.6rem' }}>Evening</th>
                  <th style={{ padding: '0.6rem' }}>Calves</th>
                  <th style={{ padding: '0.6rem' }}>Total</th>
                  <th style={{ padding: '0.6rem' }}>Notes</th>
                </tr>
              </thead>
              <tbody>
                {gavyamList.map(g => (
                  <tr key={g.id} style={{ borderBottom: '1px solid #f5f5f4' }}>
                    <td style={{ padding: '0.6rem', fontWeight: 700 }}>{g.log_date}</td>
                    <td style={{ padding: '0.6rem' }}>{g.morning_milk} L</td>
                    <td style={{ padding: '0.6rem' }}>{g.evening_milk} L</td>
                    <td style={{ padding: '0.6rem', color: '#b45309' }}>{g.calf_consumption} L</td>
                    <td style={{ padding: '0.6rem', fontWeight: 700, color: '#15803d' }}>{Number(g.morning_milk) + Number(g.evening_milk)} L</td>
                    <td style={{ padding: '0.6rem', color: '#57534e' }}>{g.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.25rem', border: '1px solid #e7e5e4', overflowX: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>Chara & Shelter Supplies</h2>
              </div>
              <button type="button" onClick={() => setShowItemModal(true)} style={{ backgroundColor: '#b45309', color: '#ffffff', fontWeight: 600, fontSize: '0.85rem', padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                + Add Item
              </button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e7e5e4', color: '#78716c' }}>
                  <th style={{ padding: '0.6rem' }}>Item</th>
                  <th style={{ padding: '0.6rem' }}>Category</th>
                  <th style={{ padding: '0.6rem' }}>Stock</th>
                  <th style={{ padding: '0.6rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {inventoryList.map(item => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f5f5f4' }}>
                    <td style={{ padding: '0.6rem', fontWeight: 700 }}>{item.item_name}</td>
                    <td style={{ padding: '0.6rem' }}>{item.category}</td>
                    <td style={{ padding: '0.6rem', fontWeight: 700, color: '#15803d' }}>{item.quantity} {item.unit}</td>
                    <td style={{ padding: '0.6rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button onClick={() => { setSelectedItem(item); setLogType('IN'); setShowStockLogModal(true); }} style={{ marginRight: '0.3rem', padding: '0.25rem 0.5rem', fontSize: '0.75rem', backgroundColor: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', borderRadius: '4px', cursor: 'pointer' }}>+ IN</button>
                      <button onClick={() => { setSelectedItem(item); setLogType('OUT'); setShowStockLogModal(true); }} style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', backgroundColor: '#fff7ed', color: '#c2410c', border: '1px solid #fed7aa', borderRadius: '4px', cursor: 'pointer' }}>- OUT</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'donations' && (
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.25rem', border: '1px solid #e7e5e4', overflowX: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>Gau Daan & Donations (80G)</h2>
                <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: '#78716c' }}>Total: ₹{totalDonations.toLocaleString('en-IN')}</p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button onClick={handleExportDonationsCSV} style={{ backgroundColor: '#1e3a8a', color: '#ffffff', fontWeight: 600, fontSize: '0.8rem', padding: '0.5rem 0.9rem', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                  📥 Export CSV
                </button>
                <button type="button" onClick={() => { setEditingDonationId(null); setDonorName(''); setDonationAmount(''); setDonorPan(''); setDonationTxnRef(''); setDonationDate(''); setDonationCattleTag(''); setPaymentMode('Cash'); setShowDonationModal(true); }} style={{ backgroundColor: '#15803d', color: '#ffffff', fontWeight: 600, fontSize: '0.85rem', padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                  + Record Donation
                </button>
              </div>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e7e5e4', color: '#78716c' }}>
                  <th style={{ padding: '0.6rem' }}>Date</th>
                  <th style={{ padding: '0.6rem' }}>Receipt #</th>
                  <th style={{ padding: '0.6rem' }}>Donor</th>
                  <th style={{ padding: '0.6rem' }}>Animal (Dattak)</th>
                  <th style={{ padding: '0.6rem' }}>Amount</th>
                  <th style={{ padding: '0.6rem' }}>Mode & Ref</th>
                  <th style={{ padding: '0.6rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {donationsList.map(d => (
                  <tr key={d.id} style={{ borderBottom: '1px solid #f5f5f4' }}>
                    <td style={{ padding: '0.6rem', color: '#78716c' }}>{d.donation_date || d.created_at?.split('T')[0] || '—'}</td>
                    <td style={{ padding: '0.6rem', fontWeight: 700, color: '#b45309' }}>{d.receipt_number}</td>
                    <td style={{ padding: '0.6rem', fontWeight: 600 }}>{d.donor_name}</td>
                    <td style={{ padding: '0.6rem' }}>
                      {d.cattle_tag ? <span style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '0.15rem 0.45rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700 }}>🐄 {d.cattle_tag}</span> : 'General'}
                    </td>
                    <td style={{ padding: '0.6rem', fontWeight: 700 }}>₹{Number(d.amount).toLocaleString('en-IN')}</td>
                    <td style={{ padding: '0.6rem' }}>{d.payment_mode} {d.transaction_ref ? `(${d.transaction_ref})` : ''}</td>
                    <td style={{ padding: '0.6rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button onClick={() => handlePrintReceipt(d)} style={{ marginRight: '0.3rem', padding: '0.2rem 0.4rem', fontSize: '0.75rem', backgroundColor: '#f0fdf4', color: '#15803d', border: '1px solid #86efac', borderRadius: '4px', fontWeight: 700, cursor: 'pointer' }}>Print</button>
                      <button onClick={() => {
                        setEditingDonationId(d.id);
                        setDonorName(d.donor_name);
                        setDonationAmount(d.amount);
                        setPaymentMode(d.payment_mode || 'Cash');
                        setDonationTxnRef(d.transaction_ref || '');
                        setDonationCattleTag(d.cattle_tag || '');
                        setDonorPan('');
                        setDonationDate(d.donation_date || '');
                        setReceiptToPrint(d);
                        setShowDonationModal(true);
                      }} style={{ marginRight: '0.3rem', padding: '0.2rem 0.4rem', fontSize: '0.75rem', border: '1px solid #d6d3d1', borderRadius: '4px', background: '#fff', cursor: 'pointer' }}>Edit</button>
                      <button onClick={() => handleDeleteDonation(d.id)} style={{ padding: '0.2rem 0.4rem', fontSize: '0.75rem', border: '1px solid #fecaca', borderRadius: '4px', background: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'expenses' && (
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.25rem', border: '1px solid #e7e5e4', overflowX: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>Trust Monthly Expenses</h2>
                <p style={{ margin: '0.15rem 0 0', fontSize: '0.85rem', color: '#15803d', fontWeight: 700 }}>
                  Trust Bank Balance: ₹{trustBankBalance.toLocaleString('en-IN')} | Personal Funds Spent: ₹{personalExpenses.toLocaleString('en-IN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingExpenseId(null);
                  setExpenseTitle('');
                  setExpenseAmount('');
                  setExpenseCategory('Fodder & Feed');
                  setExpenseDate('');
                  setExpensePaymentMode('Cash');
                  setExpenseContributor('');
                  setExpenseTxnRef('');
                  setExpenseBillNo('');
                  setReviewStatus('Cleared');
                  setReviewNote('');
                  setAiFilledNotice(false);
                  setScannedEntries([]);
                  setShowExpenseModal(true);
                }}
                style={{ backgroundColor: '#c2410c', color: '#ffffff', fontWeight: 600, fontSize: '0.85rem', padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', cursor: 'pointer' }}
              >
                + Record Expense
              </button>
            </div>

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <button onClick={() => setCategoryFilter('ALL')} style={{ padding: '0.25rem 0.65rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', border: '1px solid #d6d3d1', backgroundColor: categoryFilter === 'ALL' ? '#1c1917' : '#f5f5f4', color: categoryFilter === 'ALL' ? '#fff' : '#44403c' }}>
                All ({expensesList.length})
              </button>
              {Object.entries(EXPENSE_CATEGORY_META).map(([catKey, meta]) => (
                <button
                  key={catKey}
                  onClick={() => setCategoryFilter(categoryFilter === catKey ? 'ALL' : catKey)}
                  style={{
                    padding: '0.25rem 0.65rem',
                    borderRadius: '9999px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: `1.5px solid ${categoryFilter === catKey ? meta.text : meta.border}`,
                    backgroundColor: meta.bg,
                    color: meta.text,
                  }}
                >
                  {meta.code} • {meta.label}
                </button>
              ))}
              <button
                onClick={() => setOnlyJointDecision(!onlyJointDecision)}
                style={{
                  padding: '0.25rem 0.7rem',
                  borderRadius: '9999px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: '1.5px solid #eab308',
                  backgroundColor: onlyJointDecision ? '#eab308' : '#fef9c3',
                  color: onlyJointDecision ? '#fff' : '#854d0e',
                }}
              >
                🟡 Joint Decision ({jointDecisionCount})
              </button>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e7e5e4', color: '#78716c' }}>
                  <th style={{ padding: '0.6rem' }}>#</th>
                  <th style={{ padding: '0.6rem' }}>Date</th>
                  <th style={{ padding: '0.6rem' }}>Bill #</th>
                  <th style={{ padding: '0.6rem' }}>Title & Note</th>
                  <th style={{ padding: '0.6rem' }}>Index & Category</th>
                  <th style={{ padding: '0.6rem' }}>Amount</th>
                  <th style={{ padding: '0.6rem' }}>Paid From</th>
                  <th style={{ padding: '0.6rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.map((exp, idx) => {
                  const meta = getCategoryMeta(exp.category);
                  const rowNum = String(filteredExpenses.length - idx).padStart(2, '0');
                  const needsJoint = exp.review_status === 'Joint Decision';
                  const isHold = exp.review_status === 'Hold';
                  return (
                    <tr
                      key={exp.id}
                      style={{
                        borderBottom: '1px solid #f5f5f4',
                        backgroundColor: needsJoint ? '#fefce8' : isHold ? '#fef2f2' : '#ffffff',
                        boxShadow: needsJoint ? 'inset 4px 0 0 #eab308' : isHold ? 'inset 4px 0 0 #dc2626' : `inset 4px 0 0 ${meta.text}`,
                      }}
                    >
                      <td style={{ padding: '0.6rem', fontWeight: 700, color: '#57534e' }}>#{rowNum}</td>
                      <td style={{ padding: '0.6rem', color: '#78716c', whiteSpace: 'nowrap' }}>{exp.expense_date || exp.created_at?.split('T')[0] || '—'}</td>
                      <td style={{ padding: '0.6rem', fontWeight: 700 }}>{exp.bill_number || 'N/A'}</td>
                      <td style={{ padding: '0.6rem', fontWeight: 600 }}>
                        {exp.title}
                        {exp.review_status && exp.review_status !== 'Cleared' && (
                          <span style={{ display: 'block', fontSize: '0.72rem', color: isHold ? '#b91c1c' : '#854d0e', fontWeight: 700 }}>
                            {isHold ? '🔴 Hold' : '🟡 Joint Decision'}{exp.review_note ? `: ${exp.review_note}` : ''}
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '0.6rem' }}>
                        <span style={{ padding: '0.2rem 0.55rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 700, backgroundColor: meta.bg, color: meta.text, border: `1px solid ${meta.border}`, whiteSpace: 'nowrap' }}>
                          {meta.code} &bull; {meta.label}
                        </span>
                      </td>
                      <td style={{ padding: '0.6rem', fontWeight: 700, color: '#b91c1c' }}>₹{Number(exp.amount).toLocaleString('en-IN')}</td>
                      <td style={{ padding: '0.6rem' }}>
                        <span style={{ padding: '0.15rem 0.45rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: exp.payment_mode?.startsWith('Personal Funds') ? '#fef3c7' : '#f0fdf4', color: exp.payment_mode?.startsWith('Personal Funds') ? '#92400e' : '#15803d' }}>
                          {exp.payment_mode || 'Cash'}
                        </span>
                      </td>
                      <td style={{ padding: '0.6rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button onClick={() => {
                          setEditingExpenseId(exp.id);
                          setExpenseTitle(exp.title);
                          setExpenseCategory(exp.category || 'Fodder & Feed');
                          setExpenseAmount(exp.amount);
                          const isPers = exp.payment_mode?.startsWith('Personal Funds');
                          setExpensePaymentMode(isPers ? 'Personal Funds' : (exp.payment_mode || 'Cash'));
                          setExpenseContributor(isPers ? exp.payment_mode.replace('Personal Funds (', '').replace(')', '') : '');
                          setExpenseTxnRef(!isPers ? (exp.transaction_ref || '') : '');
                          setExpenseBillNo(exp.bill_number || '');
                          setExpenseDate(exp.expense_date || '');
                          setReviewStatus((exp.review_status as 'Cleared' | 'Joint Decision' | 'Hold') || 'Cleared');
                          setReviewNote(exp.review_note || '');
                          setAiFilledNotice(false);
                          setScannedEntries([]);
                          setShowExpenseModal(true);
                        }} style={{ marginRight: '0.3rem', padding: '0.2rem 0.4rem', fontSize: '0.75rem', border: '1px solid #d6d3d1', borderRadius: '4px', background: '#fff', cursor: 'pointer' }}>Edit</button>
                        <button onClick={() => handleDeleteExpense(exp.id)} style={{ padding: '0.2rem 0.4rem', fontSize: '0.75rem', border: '1px solid #fecaca', borderRadius: '4px', background: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}>Delete</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'staff' && (
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.25rem', border: '1px solid #e7e5e4', overflowX: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>👷 Sevadar & Salary Register</h2>
              </div>
              <button type="button" onClick={() => { setEditingStaffId(null); setStaffName(''); setStaffRole('Gwala / Caretaker'); setStaffSalary(''); setStaffAdvance('0'); setStaffAdvanceNotes(''); setShowStaffModal(true); }} style={{ backgroundColor: '#b45309', color: '#ffffff', fontWeight: 600, fontSize: '0.85rem', padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                + Enroll Sevadar
              </button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e7e5e4', color: '#78716c' }}>
                  <th style={{ padding: '0.6rem' }}>Name & Role</th>
                  <th style={{ padding: '0.6rem' }}>Salary</th>
                  <th style={{ padding: '0.6rem' }}>Advance / Upad</th>
                  <th style={{ padding: '0.6rem' }}>Payable</th>
                  <th style={{ padding: '0.6rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {staffList.map(s => (
                  <tr key={s.id} style={{ borderBottom: '1px solid #f5f5f4' }}>
                    <td style={{ padding: '0.6rem', fontWeight: 700 }}>{s.full_name} <span style={{ display: 'block', fontSize: '0.75rem', color: '#78716c', fontWeight: 400 }}>{s.role}</span></td>
                    <td style={{ padding: '0.6rem' }}>₹{Number(s.monthly_salary).toLocaleString('en-IN')}</td>
                    <td style={{ padding: '0.6rem', color: '#c2410c' }}>₹{Number(s.advance_taken || 0).toLocaleString('en-IN')}</td>
                    <td style={{ padding: '0.6rem', color: '#15803d', fontWeight: 700 }}>₹{(Number(s.monthly_salary) - Number(s.advance_taken || 0)).toLocaleString('en-IN')}</td>
                    <td style={{ padding: '0.6rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button onClick={() => { setEditingStaffId(s.id); setStaffName(s.full_name); setStaffRole(s.role); setStaffSalary(s.monthly_salary); setStaffAdvance(s.advance_taken || '0'); setStaffAdvanceNotes(s.advance_notes || ''); setShowStaffModal(true); }} style={{ marginRight: '0.3rem', padding: '0.25rem 0.5rem', fontSize: '0.75rem', border: '1px solid #d6d3d1', borderRadius: '4px', background: '#fff', cursor: 'pointer' }}>Edit</button>
                      <button onClick={() => handleDeleteStaff(s.id)} style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', border: '1px solid #fecaca', borderRadius: '4px', background: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'docs' && (
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.25rem', border: '1px solid #e7e5e4', overflowX: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>📁 Trust Compliance Document Locker</h2>
              </div>
              <button type="button" onClick={() => { setDocTitle(''); setDocExpiry(''); setDocUrl(''); setShowDocModal(true); }} style={{ backgroundColor: '#b45309', color: '#ffffff', fontWeight: 600, fontSize: '0.85rem', padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                + Add Document
              </button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e7e5e4', color: '#78716c' }}>
                  <th style={{ padding: '0.6rem' }}>Title</th>
                  <th style={{ padding: '0.6rem' }}>Category</th>
                  <th style={{ padding: '0.6rem' }}>Expiry</th>
                  <th style={{ padding: '0.6rem', textAlign: 'right' }}>Link</th>
                </tr>
              </thead>
              <tbody>
                {docsList.map(doc => (
                  <tr key={doc.id} style={{ borderBottom: '1px solid #f5f5f4' }}>
                    <td style={{ padding: '0.6rem', fontWeight: 700 }}>{doc.doc_title}</td>
                    <td style={{ padding: '0.6rem' }}>{doc.category}</td>
                    <td style={{ padding: '0.6rem' }}>{doc.expiry_date || 'Lifetime'}</td>
                    <td style={{ padding: '0.6rem', textAlign: 'right' }}>
                      {doc.file_url ? <a href={doc.file_url} target="_blank" rel="noreferrer" style={{ color: '#1e3a8a', fontWeight: 700 }}>Open ↗</a> : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'reports' && (
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.5rem', border: '1px solid #e7e5e4', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>📊 Gaushala & Trust Complete Reports & Analytics</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
              <div style={{ backgroundColor: '#fafaf9', padding: '1.25rem', borderRadius: '12px', border: '1px solid #e7e5e4' }}>
                <p style={{ fontSize: '0.8rem', color: '#78716c', fontWeight: 600, margin: 0 }}>Total Cattle</p>
                <h3 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#b45309', margin: '0.25rem 0 0' }}>{cattleList.length}</h3>
                <p style={{ fontSize: '0.75rem', color: '#15803d', margin: '0.3rem 0 0', fontWeight: 600 }}>Ashram: {ashramFundedCount + sponsoredCount} | Taken Home: {takenHomeCount}</p>
              </div>
              <div style={{ backgroundColor: '#fafaf9', padding: '1.25rem', borderRadius: '12px', border: '1px solid #e7e5e4' }}>
                <p style={{ fontSize: '0.8rem', color: '#78716c', fontWeight: 600, margin: 0 }}>Total Donations (80G)</p>
                <h3 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#15803d', margin: '0.25rem 0 0' }}>₹{totalDonations.toLocaleString('en-IN')}</h3>
                <p style={{ fontSize: '0.75rem', color: '#78716c', margin: '0.3rem 0 0' }}>Receipts: {donationsList.length}</p>
              </div>
              <div style={{ backgroundColor: '#fafaf9', padding: '1.25rem', borderRadius: '12px', border: '1px solid #e7e5e4' }}>
                <p style={{ fontSize: '0.8rem', color: '#78716c', fontWeight: 600, margin: 0 }}>Trust Bank Balance</p>
                <h3 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#15803d', margin: '0.25rem 0 0' }}>₹{trustBankBalance.toLocaleString('en-IN')}</h3>
                <p style={{ fontSize: '0.75rem', color: '#c2410c', fontWeight: 600, margin: '0.3rem 0 0' }}>Personal Funds Invested: ₹{personalExpenses.toLocaleString('en-IN')}</p>
              </div>
              <div style={{ backgroundColor: '#fafaf9', padding: '1.25rem', borderRadius: '12px', border: '1px solid #e7e5e4' }}>
                <p style={{ fontSize: '0.8rem', color: '#78716c', fontWeight: 600, margin: 0 }}>Total Expenses</p>
                <h3 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#c2410c', margin: '0.25rem 0 0' }}>₹{totalExpenses.toLocaleString('en-IN')}</h3>
                <p style={{ fontSize: '0.75rem', color: '#78716c', margin: '0.3rem 0 0' }}>Total Bills: {expensesList.length}</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
              <div style={{ backgroundColor: '#fafaf9', padding: '1.25rem', borderRadius: '12px', border: '1px solid #e7e5e4', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 1rem 0', color: '#1c1917', alignSelf: 'flex-start' }}>🥧 Expense Distribution (Pie Chart)</h3>
                <div style={{ width: '170px', height: '170px', borderRadius: '50%', background: pieGradient, marginBottom: '1rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }} />
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {categoryEntries.map(([cat, amt], idx) => {
                    const pct = totalExpenses > 0 ? Math.round((amt / totalExpenses) * 100) : 0;
                    return (
                      <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600, color: '#44403c' }}>
                          <span style={{ width: '10px', height: '10px', borderRadius: '2px', backgroundColor: pieColors[idx % pieColors.length], display: 'inline-block' }} />
                          {cat}
                        </span>
                        <span style={{ fontWeight: 700 }}>{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ backgroundColor: '#fafaf9', padding: '1.25rem', borderRadius: '12px', border: '1px solid #e7e5e4' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 1rem 0', color: '#1c1917' }}>📈 Category-wise Expense Breakdown (Bar Graph)</h3>
                {categoryEntries.length === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: '#78716c' }}>No expenses recorded yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {categoryEntries.map(([cat, amt], idx) => {
                      const percentage = totalExpenses > 0 ? Math.round((amt / totalExpenses) * 100) : 0;
                      return (
                        <div key={cat} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 600, color: '#44403c' }}>
                            <span>{cat}</span>
                            <span>₹{amt.toLocaleString('en-IN')} ({percentage}%)</span>
                          </div>
                          <div style={{ width: '100%', backgroundColor: '#e7e5e4', borderRadius: '9999px', height: '10px', overflow: 'hidden' }}>
                            <div style={{ width: `${percentage}%`, backgroundColor: pieColors[idx % pieColors.length], height: '100%', borderRadius: '9999px', transition: 'width 0.5s ease' }}></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.5rem', border: '1px solid #e7e5e4', overflowX: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0, color: '#1e3a8a' }}>👥 Trustee & User Management</h2>
              <button type="button" onClick={() => setShowUserModal(true)} style={{ backgroundColor: '#1e3a8a', color: '#fff', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}>
                + Add Trustee
              </button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e7e5e4', color: '#78716c' }}>
                  <th style={{ padding: '0.6rem' }}>User ID</th>
                  <th style={{ padding: '0.6rem' }}>Name</th>
                  <th style={{ padding: '0.6rem' }}>Role</th>
                  <th style={{ padding: '0.6rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {userList.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid #f5f5f4' }}>
                    <td style={{ padding: '0.6rem', fontWeight: 700, color: '#b45309' }}>{u.trustee_id}</td>
                    <td style={{ padding: '0.6rem', fontWeight: 600 }}>{u.full_name}</td>
                    <td style={{ padding: '0.6rem' }}>{u.role}</td>
                    <td style={{ padding: '0.6rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button onClick={() => handleOpenEditUser(u)} style={{ marginRight: '0.3rem', padding: '0.25rem 0.5rem', fontSize: '0.75rem', border: '1px solid #d6d3d1', borderRadius: '4px', background: '#fff', cursor: 'pointer' }}>Edit</button>
                      <button onClick={() => { setSelectedUserToEdit(u); setResetPwInput(''); setShowResetPwModal(true); }} style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', border: '1px solid #fed7aa', borderRadius: '4px', background: '#fff7ed', color: '#c2410c', cursor: 'pointer' }}>Reset PW</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODALS */}
      {showAnimalModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 110 }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', maxWidth: '480px', width: '100%', padding: '1.5rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '0 0 1rem 0' }}>{editingAnimalId ? 'Edit Animal & Adoption' : 'Enroll Animal'}</h3>
            <form onSubmit={handleSaveAnimal} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <input required value={tagNumber} onChange={e => setTagNumber(e.target.value)} placeholder="Tag ID *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <input required value={name} onChange={e => setName(e.target.value)} placeholder="Name *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <input required value={gender} onChange={e => setGender(e.target.value)} placeholder="Category (Cow / Calf / Bull) *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <input required value={locationShed} onChange={e => setLocationShed(e.target.value)} placeholder="Shed *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#57534e' }}>Adoption / Funding Status *</label>
                <select value={adoptionType} onChange={e => setAdoptionType(e.target.value)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1', boxSizing: 'border-box' }}>
                  <option value="Ashram Funded">Ashram Funded (No Sponsor)</option>
                  <option value="In-Ashram Gau-Dattak">In-Ashram Gau-Dattak (Sponsored in Ashram)</option>
                  <option value="Adopted & Taken Home">Adopted & Taken Home (Outside Ashram)</option>
                </select>
              </div>

              {adoptionType !== 'Ashram Funded' && (
                <div style={{ backgroundColor: '#fafaf9', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e7e5e4', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <div>
                    <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#57534e' }}>Adoption Plan Duration *</label>
                    <select value={adoptionDuration} onChange={e => setAdoptionDuration(e.target.value)} style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #d6d3d1', boxSizing: 'border-box' }}>
                      <option value="1 Week">1 Week</option>
                      <option value="1 Month">1 Month</option>
                      <option value="3 Months">3 Months</option>
                      <option value="6 Months">6 Months</option>
                      <option value="1 Year">1 Year</option>
                      <option value="Permanent / Lifetime">Permanent / Lifetime</option>
                    </select>
                  </div>
                  <input required value={sponsorName} onChange={e => setSponsorName(e.target.value)} placeholder="Sponsor / Adopter Full Name *" style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
                  <input value={adopterPhone} onChange={e => setAdopterPhone(e.target.value)} placeholder="Adopter Mobile Number (Optional)" style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#57534e' }}>Start Date</label>
                      <input type="date" value={adoptionStartDate} onChange={e => setAdoptionStartDate(e.target.value)} style={{ width: '100%', padding: '0.45rem', borderRadius: '6px', border: '1px solid #d6d3d1', boxSizing: 'border-box' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#57534e' }}>Renewal / End Date</label>
                      <input type="date" value={adoptionEndDate} onChange={e => setAdoptionEndDate(e.target.value)} style={{ width: '100%', padding: '0.45rem', borderRadius: '6px', border: '1px solid #d6d3d1', boxSizing: 'border-box' }} />
                    </div>
                  </div>
                </div>
              )}

              <select value={healthStatus} onChange={e => setHealthStatus(e.target.value)} style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }}>
                <option value="Healthy">Healthy</option>
                <option value="Under Treatment">Under Treatment</option>
                <option value="Critical">Critical</option>
              </select>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setShowAnimalModal(false)} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #d6d3d1', backgroundColor: '#fff' }}>Cancel</button>
                <button type="submit" style={{ padding: '0.5rem 1.2rem', borderRadius: '6px', border: 'none', backgroundColor: '#b45309', color: '#fff', fontWeight: 600 }}>Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showMedicalModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 110 }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', maxWidth: '480px', width: '100%', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Log Treatment</h3>
            <form onSubmit={handleSaveMedical} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <select required value={medCattleId} onChange={e => setMedCattleId(e.target.value)} style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }}>
                <option value="">-- Select Sick Animal --</option>
                {sickCattleList.map(c => <option key={c.id} value={c.id}>{c.tag_number} - {c.name} ({c.health_status})</option>)}
              </select>
              <input required value={condition} onChange={e => setCondition(e.target.value)} placeholder="Diagnosis *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <input value={treatmentDetails} onChange={e => setTreatmentDetails(e.target.value)} placeholder="Medicines" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setShowMedicalModal(false)} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #d6d3d1', backgroundColor: '#fff' }}>Cancel</button>
                <button type="submit" style={{ padding: '0.5rem 1.2rem', borderRadius: '6px', border: 'none', backgroundColor: '#b45309', color: '#fff', fontWeight: 600 }}>Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showVaccineModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 110 }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', maxWidth: '440px', width: '100%', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 1rem 0' }}>💉 Schedule Vaccine</h3>
            <form onSubmit={handleSaveVaccine} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <input required value={vacCattleTag} onChange={e => setVacCattleTag(e.target.value)} placeholder="Animal Tag ID (or ALL) *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <select value={vaccineType} onChange={e => setVaccineType(e.target.value)} style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }}>
                <option value="FMD (Foot & Mouth)">FMD (Foot & Mouth)</option>
                <option value="Deworming (3-Month Dose)">Deworming (3-Month Dose)</option>
                <option value="Anti-Rabies">Anti-Rabies</option>
                <option value="Tetanus">Tetanus</option>
                <option value="HS / BQ Vaccine">HS / BQ Vaccine</option>
                <option value="Other (Manual)">Other (Manual Type)</option>
              </select>
              {vaccineType === 'Other (Manual)' && (
                <input required value={customVaccine} onChange={e => setCustomVaccine(e.target.value)} placeholder="Type Custom Vaccine Name *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              )}
              <input type="date" required value={vacDueDate} onChange={e => setVacDueDate(e.target.value)} style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setShowVaccineModal(false)} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #d6d3d1', backgroundColor: '#fff' }}>Cancel</button>
                <button type="submit" style={{ padding: '0.5rem 1.2rem', borderRadius: '6px', border: 'none', backgroundColor: '#15803d', color: '#fff', fontWeight: 600 }}>Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showGavyamModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 110 }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', maxWidth: '440px', width: '100%', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 1rem 0' }}>🥛 Log Milk Yield</h3>
            <form onSubmit={handleSaveGavyam} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <input type="number" step="any" required value={morningMilk} onChange={e => setMorningMilk(e.target.value)} placeholder="Morning Milk (L) *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <input type="number" step="any" required value={eveningMilk} onChange={e => setEveningMilk(e.target.value)} placeholder="Evening Milk (L) *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <input type="number" step="any" value={calfMilk} onChange={e => setCalfMilk(e.target.value)} placeholder="Fed to Calves (L)" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setShowGavyamModal(false)} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #d6d3d1', backgroundColor: '#fff' }}>Cancel</button>
                <button type="submit" style={{ padding: '0.5rem 1.2rem', borderRadius: '6px', border: 'none', backgroundColor: '#b45309', color: '#fff', fontWeight: 600 }}>Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showItemModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 110 }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', maxWidth: '440px', width: '100%', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Add Supply Item</h3>
            <form onSubmit={handleSaveNewItem} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <input required value={newItemName} onChange={e => setNewItemName(e.target.value)} placeholder="Item Name *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <select value={newItemUnit} onChange={e => setNewItemUnit(e.target.value)} style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }}>
                <option value="Kg">Kg</option>
                <option value="Gram">Gram</option>
                <option value="Bori / Bag">Bori / Bag</option>
                <option value="Packet">Packet</option>
                <option value="Litre">Litre</option>
                <option value="Pcs">Pcs</option>
              </select>
              <input type="number" step="any" value={newItemQty} onChange={e => setNewItemQty(e.target.value)} placeholder="Quantity" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setShowItemModal(false)} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #d6d3d1', backgroundColor: '#fff' }}>Cancel</button>
                <button type="submit" style={{ padding: '0.5rem 1.2rem', borderRadius: '6px', border: 'none', backgroundColor: '#b45309', color: '#fff', fontWeight: 600 }}>Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showStockLogModal && selectedItem && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 110 }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', maxWidth: '420px', width: '100%', padding: '1.75rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '0 0 0.5rem 0' }}>{logType === 'IN' ? 'Stock Entry' : 'Feed Out'}</h3>
            <form onSubmit={handleSaveStockLog} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <input type="number" step="any" required value={logQty} onChange={e => setLogQty(e.target.value)} placeholder="Quantity *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setShowStockLogModal(false)} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #d6d3d1', backgroundColor: '#fff' }}>Cancel</button>
                <button type="submit" style={{ padding: '0.5rem 1.2rem', borderRadius: '6px', border: 'none', backgroundColor: '#15803d', color: '#fff', fontWeight: 600 }}>Confirm</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDonationModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 110 }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', maxWidth: '480px', width: '100%', padding: '1.5rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: '#15803d' }}>{editingDonationId ? 'Edit Donation' : 'Record Donation'}</h3>
            <form onSubmit={handleSaveDonation} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#57534e' }}>Date *</label>
                <input type="date" required value={donationDate} onChange={e => setDonationDate(e.target.value)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1', boxSizing: 'border-box' }} />
              </div>
              <input required value={donorName} onChange={e => setDonorName(e.target.value)} placeholder="Donor Name *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#57534e' }}>For Specific Animal / Gau-Dattak (Optional)</label>
                <select value={donationCattleTag} onChange={e => setDonationCattleTag(e.target.value)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1', boxSizing: 'border-box' }}>
                  <option value="">-- General Trust Donation (All Animals) --</option>
                  {cattleList.map(c => (
                    <option key={c.id} value={c.tag_number}>
                      {c.tag_number} - {c.name} {c.sponsor_name ? `(Sponsored by: ${c.sponsor_name})` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <input value={donorPan} onChange={e => setDonorPan(e.target.value)} placeholder="PAN Number (For 80G)" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1', textTransform: 'uppercase' }} />
              <input type="number" required value={donationAmount} onChange={e => setDonationAmount(e.target.value)} placeholder="Amount (₹) *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <select value={paymentMode} onChange={e => setPaymentMode(e.target.value)} style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }}>
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="Cheque">Cheque</option>
              </select>
              {paymentMode !== 'Cash' && (
                <input required value={donationTxnRef} onChange={e => setDonationTxnRef(e.target.value)} placeholder="Transaction / Reference Number *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setShowDonationModal(false)} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #d6d3d1', backgroundColor: '#fff' }}>Cancel</button>
                <button type="submit" style={{ padding: '0.5rem 1.2rem', borderRadius: '6px', border: 'none', backgroundColor: '#15803d', color: '#fff', fontWeight: 600 }}>Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showExpenseModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 110 }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', maxWidth: '520px', width: '100%', padding: '1.5rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '0 0 1rem 0' }}>{editingExpenseId ? 'Edit Expense' : 'Record Expense'}</h3>
            <form onSubmit={handleSaveExpense} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ backgroundColor: '#fafaf9', padding: '0.7rem', borderRadius: '8px', border: '1px dashed #d6d3d1', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#57534e' }}>📷 Scan Bill / Notebook Photo (AI Auto-Fill, Multi-Entry Editable)</label>
                <input type="file" accept="image/*" capture="environment" disabled={scanningBill || savingBatch} onChange={e => handleScanExpensePhoto(e.target.files?.[0] || null)} />
                {scanningBill && <span style={{ fontSize: '0.75rem', color: '#b45309', fontWeight: 600 }}>Reading photo with AI...</span>}
                {aiFilledNotice && (
                  <span style={{ fontSize: '0.75rem', color: '#15803d', fontWeight: 600 }}>
                    {scannedEntries.length > 1
                      ? `${scannedEntries.length} notebook entries mili hain — neeche review/edit karke Save All karein.`
                      : 'AI ne fields bhar diye hain — verify/edit karke save karein.'}
                  </span>
                )}
              </div>

              {scannedEntries.length > 1 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', backgroundColor: '#fffbeb', border: '1px solid #fcd34d', borderRadius: '10px', padding: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                    <strong style={{ fontSize: '0.9rem', color: '#92400e' }}>📒 Scanned Notebook Entries ({scannedEntries.length})</strong>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1c1917' }}>Total: ₹{batchTotal.toLocaleString('en-IN')}</span>
                  </div>

                  {scannedEntries.map((row, idx) => {
                    const rowMeta = getCategoryMeta(row.category);
                    return (
                      <div key={idx} style={{ backgroundColor: '#ffffff', border: '1px solid #e7e5e4', borderLeft: `4px solid ${rowMeta.text}`, borderRadius: '8px', padding: '0.7rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#57534e' }}>Entry #{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() => setScannedEntries(prev => prev.filter((_, i) => i !== idx))}
                            style={{ fontSize: '0.72rem', color: '#b91c1c', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '4px', padding: '0.15rem 0.45rem', cursor: 'pointer' }}
                          >
                            Remove
                          </button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
                          <input
                            type="date"
                            value={row.date}
                            onChange={e => setScannedEntries(prev => prev.map((r, i) => i === idx ? { ...r, date: e.target.value } : r))}
                            style={{ padding: '0.45rem', borderRadius: '6px', border: '1px solid #d6d3d1', fontSize: '0.8rem' }}
                          />
                          <input
                            type="number"
                            value={row.amount}
                            onChange={e => setScannedEntries(prev => prev.map((r, i) => i === idx ? { ...r, amount: e.target.value } : r))}
                            placeholder="Amount (₹)"
                            style={{ padding: '0.45rem', borderRadius: '6px', border: '1px solid #d6d3d1', fontSize: '0.8rem' }}
                          />
                        </div>

                        <input
                          value={row.title}
                          onChange={e => setScannedEntries(prev => prev.map((r, i) => i === idx ? { ...r, title: e.target.value } : r))}
                          placeholder="Title / Item description"
                          style={{ padding: '0.45rem', borderRadius: '6px', border: '1px solid #d6d3d1', fontSize: '0.8rem' }}
                        />

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
                          <select
                            value={row.category}
                            onChange={e => setScannedEntries(prev => prev.map((r, i) => i === idx ? { ...r, category: e.target.value } : r))}
                            style={{ padding: '0.45rem', borderRadius: '6px', border: '1px solid #d6d3d1', fontSize: '0.78rem' }}
                          >
                            <option value="Fodder & Feed">01 • Grass & Fodder</option>
                            <option value="Puja & Miscellaneous">02 • Puja & Samagri</option>
                            <option value="Medical & Treatment">03 • Medical & Vet</option>
                            <option value="Staff Salary">04 • Staff Salary</option>
                            <option value="Maintenance & Repairs">05 • Maintenance</option>
                            <option value="Electricity & Utility">06 • Electricity & Utility</option>
                          </select>

                          <select
                            value={row.review_status}
                            onChange={e => setScannedEntries(prev => prev.map((r, i) => i === idx ? { ...r, review_status: e.target.value as 'Cleared' | 'Joint Decision' | 'Hold' } : r))}
                            style={{ padding: '0.45rem', borderRadius: '6px', border: '1px solid #d6d3d1', fontSize: '0.78rem' }}
                          >
                            <option value="Cleared">Cleared</option>
                            <option value="Joint Decision">🟡 Joint Decision</option>
                            <option value="Hold">🔴 Hold</option>
                          </select>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
                          <select
                            value={row.payment_mode}
                            onChange={e => setScannedEntries(prev => prev.map((r, i) => i === idx ? { ...r, payment_mode: e.target.value } : r))}
                            style={{ padding: '0.45rem', borderRadius: '6px', border: '1px solid #d6d3d1', fontSize: '0.78rem' }}
                          >
                            <option value="Personal Funds">Personal Funds</option>
                            <option value="Cash">Cash</option>
                            <option value="UPI">UPI</option>
                            <option value="Card">Card</option>
                            <option value="Cheque">Cheque</option>
                          </select>
                          <input
                            value={row.bill_number}
                            onChange={e => setScannedEntries(prev => prev.map((r, i) => i === idx ? { ...r, bill_number: e.target.value } : r))}
                            placeholder="Bill / Parchi No."
                            style={{ padding: '0.45rem', borderRadius: '6px', border: '1px solid #d6d3d1', fontSize: '0.8rem' }}
                          />
                        </div>
                      </div>
                    );
                  })}

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.25rem' }}>
                    <button
                      type="button"
                      onClick={() => setScannedEntries([])}
                      style={{ padding: '0.5rem 0.9rem', borderRadius: '6px', border: '1px solid #d6d3d1', backgroundColor: '#fff', fontSize: '0.82rem', cursor: 'pointer' }}
                    >
                      Single Form Mode
                    </button>
                    <button
                      type="button"
                      disabled={savingBatch}
                      onClick={handleSaveBatchExpenses}
                      style={{ padding: '0.5rem 1.1rem', borderRadius: '6px', border: 'none', backgroundColor: '#15803d', color: '#fff', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer' }}
                    >
                      {savingBatch ? 'Saving All...' : `Save All Entries (${scannedEntries.length})`}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#57534e' }}>Date *</label>
                    <input type="date" required value={expenseDate} onChange={e => setExpenseDate(e.target.value)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#57534e' }}>Category *</label>
                    <select value={expenseCategory} onChange={e => setExpenseCategory(e.target.value)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: `2px solid ${activeCatMeta.border}`, boxSizing: 'border-box' }}>
                      <option value="Fodder & Feed">01 • Grass & Fodder (Green)</option>
                      <option value="Puja & Miscellaneous">02 • Puja & Samagri (Orange)</option>
                      <option value="Medical & Treatment">03 • Medical & Treatment (Red)</option>
                      <option value="Staff Salary">04 • Staff Salary (Blue)</option>
                      <option value="Maintenance & Repairs">05 • Maintenance & Repairs (Amber)</option>
                      <option value="Electricity & Utility">06 • Electricity & Utility (Teal)</option>
                    </select>
                    <div style={{ marginTop: '0.35rem', padding: '0.3rem 0.6rem', borderRadius: '6px', backgroundColor: activeCatMeta.bg, color: activeCatMeta.text, borderLeft: `4px solid ${activeCatMeta.text}`, fontSize: '0.75rem', fontWeight: 700 }}>
                      Index #{activeCatMeta.code} — {activeCatMeta.label}
                    </div>
                  </div>
                  <input required value={expenseTitle} onChange={e => setExpenseTitle(e.target.value)} placeholder="Expense Title / Description (e.g. Google dhoop / Grass) *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
                  <input type="number" required value={expenseAmount} onChange={e => setExpenseAmount(e.target.value)} placeholder="Amount (₹) *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
                  <input value={expenseBillNo} onChange={e => setExpenseBillNo(e.target.value)} placeholder="Bill / Parchi No. (Optional)" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#57534e' }}>Paid From (Source) *</label>
                    <select value={expensePaymentMode} onChange={e => setExpensePaymentMode(e.target.value)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1', boxSizing: 'border-box' }}>
                      <option value="Cash">Cash</option>
                      <option value="Personal Funds">Personal Funds</option>
                      <option value="UPI">UPI</option>
                      <option value="Card">Card</option>
                      <option value="Cheque">Cheque</option>
                    </select>
                  </div>
                  {expensePaymentMode === 'Personal Funds' && (
                    <div>
                      <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#57534e' }}>Name of Trustee (Kisne Kiya) *</label>
                      <input required value={expenseContributor} onChange={e => setExpenseContributor(e.target.value)} placeholder="Enter Name (e.g. Sushanto / Mataji) *" style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1', boxSizing: 'border-box' }} />
                    </div>
                  )}
                  {expensePaymentMode !== 'Cash' && expensePaymentMode !== 'Personal Funds' && (
                    <input required value={expenseTxnRef} onChange={e => setExpenseTxnRef(e.target.value)} placeholder="Transaction Reference Number *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
                  )}
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#57534e' }}>Joint Decision Mark</label>
                    <select value={reviewStatus} onChange={e => setReviewStatus(e.target.value as 'Cleared' | 'Joint Decision' | 'Hold')} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1', boxSizing: 'border-box' }}>
                      <option value="Cleared">Cleared (No Sitting Needed)</option>
                      <option value="Joint Decision">🟡 Joint Decision (With Mataji)</option>
                      <option value="Hold">🔴 Hold / Recheck</option>
                    </select>
                  </div>
                  {reviewStatus !== 'Cleared' && (
                    <input value={reviewNote} onChange={e => setReviewNote(e.target.value)} placeholder="Short note for sitting" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
                  )}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
                    <button type="button" onClick={() => setShowExpenseModal(false)} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #d6d3d1', backgroundColor: '#fff' }}>Cancel</button>
                    <button type="submit" disabled={submitting} style={{ padding: '0.5rem 1.2rem', borderRadius: '6px', border: 'none', backgroundColor: '#c2410c', color: '#fff', fontWeight: 600 }}>{submitting ? 'Saving...' : 'Save'}</button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}

      {showStaffModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 110 }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', maxWidth: '440px', width: '100%', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 1rem 0' }}>{editingStaffId ? 'Edit Sevadar' : 'Enroll Sevadar'}</h3>
            <form onSubmit={handleSaveStaff} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <input required value={staffName} onChange={e => setStaffName(e.target.value)} placeholder="Name *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <input value={staffRole} onChange={e => setStaffRole(e.target.value)} placeholder="Role (Gwala / Caretaker)" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <input type="number" required value={staffSalary} onChange={e => setStaffSalary(e.target.value)} placeholder="Monthly Salary (₹) *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <input type="number" value={staffAdvance} onChange={e => setStaffAdvance(e.target.value)} placeholder="Total Advance / Upad (₹)" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <textarea value={staffAdvanceNotes} onChange={e => setStaffAdvanceNotes(e.target.value)} placeholder="Upad History Notes" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1', minHeight: '60px' }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setShowStaffModal(false)} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #d6d3d1', backgroundColor: '#fff' }}>Cancel</button>
                <button type="submit" style={{ padding: '0.5rem 1.2rem', borderRadius: '6px', border: 'none', backgroundColor: '#b45309', color: '#fff', fontWeight: 600 }}>Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDocModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 110 }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', maxWidth: '440px', width: '100%', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Add Document</h3>
            <form onSubmit={handleSaveDoc} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <input required value={docTitle} onChange={e => setDocTitle(e.target.value)} placeholder="Document Title *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <input type="date" value={docExpiry} onChange={e => setDocExpiry(e.target.value)} placeholder="Expiry Date" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <input value={docUrl} onChange={e => setDocUrl(e.target.value)} placeholder="Google Drive Link" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setShowDocModal(false)} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #d6d3d1', backgroundColor: '#fff' }}>Cancel</button>
                <button type="submit" style={{ padding: '0.5rem 1.2rem', borderRadius: '6px', border: 'none', backgroundColor: '#b45309', color: '#fff', fontWeight: 600 }}>Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showUserModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 120 }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', maxWidth: '460px', width: '100%', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Add Trustee</h3>
            <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <input required value={newUserName} onChange={e => setNewUserName(e.target.value)} placeholder="Full Name *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <input required value={newUserId} onChange={e => setNewUserId(e.target.value)} placeholder="User ID *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <input type="password" required value={newUserPassword} onChange={e => setNewUserPassword(e.target.value)} placeholder="Password *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setShowUserModal(false)} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #d6d3d1', backgroundColor: '#fff' }}>Cancel</button>
                <button type="submit" style={{ padding: '0.5rem 1.2rem', borderRadius: '6px', border: 'none', backgroundColor: '#1e3a8a', color: '#fff', fontWeight: 700 }}>Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditUserModal && selectedUserToEdit && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 120 }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', maxWidth: '460px', width: '100%', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Edit Trustee</h3>
            <form onSubmit={handleSaveEditUser} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <input required value={editUserName} onChange={e => setEditUserName(e.target.value)} placeholder="Full Name *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setShowEditUserModal(false)} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #d6d3d1', backgroundColor: '#fff' }}>Cancel</button>
                <button type="submit" style={{ padding: '0.5rem 1.2rem', borderRadius: '6px', border: 'none', backgroundColor: '#1e3a8a', color: '#fff', fontWeight: 700 }}>Update</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showResetPwModal && selectedUserToEdit && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 120 }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', maxWidth: '420px', width: '100%', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Reset Password</h3>
            <form onSubmit={handleSaveResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <input type="password" required value={resetPwInput} onChange={e => setResetPwInput(e.target.value)} placeholder="New Password *" style={{ padding: '0.55rem', borderRadius: '6px', border: '1px solid #d6d3d1' }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setShowResetPwModal(false)} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #d6d3d1', backgroundColor: '#fff' }}>Cancel</button>
                <button type="submit" style={{ padding: '0.5rem 1.2rem', borderRadius: '6px', border: 'none', backgroundColor: '#c2410c', color: '#fff', fontWeight: 700 }}>Reset</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}