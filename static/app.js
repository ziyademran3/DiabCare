const PRIMARY_MEDS = ['insulin', 'metformin', 'glipizide', 'glimepiride', 'glyburide'];
const EXTRA_MEDS = [
  'pioglitazone', 'rosiglitazone', 'repaglinide', 'nateglinide',
  'acarbose', 'tolazamide', 'glyburide-metformin',
];
const ALL_MEDS = [...PRIMARY_MEDS, ...EXTRA_MEDS];

const DEFAULT_MEDS = {};

const DEFAULT_FORM_VALUES = {
  age_group: '',
  gender: '',
  race: '',
  time_in_hospital: '0',
  num_medications: '0',
  num_procedures: '0',
  number_inpatient: '0',
  number_emergency: '0',
  number_outpatient: '0',
  primary_diag_category: '',
  admission_type_id: '',
  discharge_disposition_id: '',
  number_diagnoses: '0',
  A1Cresult: '',
  max_glu_serum: '',
};

const MODEL_NAMES = {
  random_forest: 'Random Forest',
  decision_tree: 'Decision Tree',
  logistic_regression: 'Logistic Regression',
};

const FEATURE_LABELS = {
  en: {
    number_inpatient_log1p: 'Prior Inpatient Visits',
    time_in_hospital: 'Time in Hospital',
    num_medications: 'Active Medications',
    num_procedures: 'Procedures Count',
    number_diagnoses: 'Total Diagnoses',
    age: 'Age Bracket',
    discharge_disposition_id_2: 'Discharged to Facility',
    discharge_disposition_id_7: 'Left Against Medical Advice',
    discharge_disposition_id_10: 'Transfer to Other Facility',
    discharge_disposition_id_18: 'Discharge: Unknown/Other',
    number_emergency_log1p: 'Prior Emergency Visits',
    number_outpatient_log1p: 'Prior Outpatient Visits',
    service_utilization_log1p: 'Total Service Utilization',
    num_active_meds: 'Active Diabetes Meds',
    meds_per_day: 'Meds Per Day',
    inpatient_ratio: 'Inpatient Visit Ratio',
    diabetesMed: 'Diabetes Med Prescribed',
    AfricanAmerican: 'Race: African American',
    Asian: 'Race: Asian',
    Caucasian: 'Race: Caucasian',
    Hispanic: 'Race: Hispanic',
    Other: 'Race: Other',
    gender_1: 'Gender (Male)',
    insulin: 'Insulin Prescribed',
    metformin: 'Metformin Prescribed',
    glipizide: 'Glipizide Prescribed',
    glimepiride: 'Glimepiride Prescribed',
    glyburide: 'Glyburide Prescribed',
    pioglitazone: 'Pioglitazone Prescribed',
    rosiglitazone: 'Rosiglitazone Prescribed',
    repaglinide: 'Repaglinide Prescribed',
    nateglinide: 'Nateglinide Prescribed',
    chlorpropamide: 'Chlorpropamide Prescribed',
    acarbose: 'Acarbose Prescribed',
    tolazamide: 'Tolazamide Prescribed',
    'glyburide-metformin': 'Glyburide-Metformin',
    'level1_diag1_1.0': 'Primary Diag: Circulatory',
    'level1_diag1_2.0': 'Primary Diag: Respiratory',
    'level1_diag1_3.0': 'Primary Diag: Digestive',
    'level1_diag1_4.0': 'Primary Diag: Diabetes',
    'level1_diag1_5.0': 'Primary Diag: Injury',
    'level1_diag1_6.0': 'Primary Diag: Musculoskeletal',
    'level1_diag1_7.0': 'Primary Diag: Genitourinary',
    'level1_diag1_8.0': 'Primary Diag: Neoplasms',
    admission_type_id_3: 'Admission: Elective',
    admission_type_id_5: 'Admission: Other',
    admission_source_id_4: 'Source: Hospital Transfer',
    admission_source_id_7: 'Source: Emergency Room',
    admission_source_id_9: 'Source: Unknown',
    'max_glu_serum_1.0': 'Elevated Glucose Serum',
    max_glu_serum: 'Max Glucose Serum',
    A1Cresult_0: 'HbA1c Result (Normal)',
    A1Cresult_1: 'HbA1c Result (Elevated)',
    A1Cresult: 'HbA1c Result',
  },
  ar: {
    number_inpatient_log1p: 'زيارات تنويم سابقة',
    time_in_hospital: 'مدة الإقامة',
    num_medications: 'عدد الأدوية الحالية',
    num_procedures: 'عدد الإجراءات الطبية',
    number_diagnoses: 'عدد التشخيصات',
    age: 'الفئة العمرية',
    discharge_disposition_id_2: 'نقل لمنشأة رعاية',
    discharge_disposition_id_7: 'خروج على مسؤولية المريض',
    discharge_disposition_id_10: 'نقل لمنشأة طبية أخرى',
    discharge_disposition_id_18: 'حالة الخروج: أخرى',
    number_emergency_log1p: 'زيارات الطوارئ',
    number_outpatient_log1p: 'زيارات العيادات',
    service_utilization_log1p: 'إجمالي استخدام الخدمات الصحية',
    num_active_meds: 'عدد الأدوية النشطة',
    meds_per_day: 'معدل الأدوية يوميًا',
    inpatient_ratio: 'نسبة زيارات التنويم',
    diabetesMed: 'صرف أدوية السكري',
    AfricanAmerican: 'العرق: أمريكي من أصل أفريقي',
    Asian: 'العرق: آسيوي',
    Caucasian: 'العرق: قوقازي',
    Hispanic: 'العرق: هسباني',
    Other: 'العرق / الخلفية: أخرى',
    gender_1: 'النوع (ذكر)',
    insulin: 'دواء الأنسولين',
    metformin: 'دواء الميتفورمين',
    glipizide: 'دواء غليبيزيد',
    glimepiride: 'دواء غليميبيريد',
    glyburide: 'دواء غليبوريد',
    pioglitazone: 'دواء بيوغليتازون',
    rosiglitazone: 'دواء روزيغليتازون',
    repaglinide: 'دواء ريباغلينيد',
    nateglinide: 'دواء ناتيجلينيد',
    chlorpropamide: 'دواء كلوربروباميد',
    acarbose: 'دواء أكاربوز',
    tolazamide: 'دواء تولازاميد',
    'glyburide-metformin': 'دواء غليبوريد-ميتفورمين',
    'level1_diag1_1.0': 'تشخيص: الجهاز الدوري',
    'level1_diag1_2.0': 'تشخيص: الجهاز التنفسي',
    'level1_diag1_3.0': 'تشخيص: الجهاز الهضمي',
    'level1_diag1_4.0': 'تشخيص: السكري',
    'level1_diag1_5.0': 'تشخيص: الإصابات',
    'level1_diag1_6.0': 'تشخيص: العظام والمفاصل',
    'level1_diag1_7.0': 'تشخيص: المسالك البولية',
    'level1_diag1_8.0': 'تشخيص: الأورام',
    admission_type_id_3: 'دخول مجدول (اختياري)',
    admission_type_id_5: 'دخول: أخرى',
    admission_source_id_4: 'مصدر الدخول: تحويل مستشفى',
    admission_source_id_7: 'مصدر الدخول: الطوارئ',
    admission_source_id_9: 'مصدر الدخول: غير محدد',
    'max_glu_serum_1.0': 'ارتفاع الجلوكوز بالدم',
    A1Cresult_0: 'نتيجة A1C (طبيعي)',
    A1Cresult_1: 'نتيجة A1C (مرتفع)',
    A1Cresult: 'نتيجة A1C',
    max_glu_serum: 'قياس الجلوكوز',
  },
};

const DIAG_LABELS = {
  ar: {
    Circulatory: 'الجهاز الدوري والقلب',
    Respiratory: 'الجهاز التنفسي',
    Digestive: 'الجهاز الهضمي',
    Diabetes: 'السكري ومضاعفاته',
    Injury: 'إصابات وحوادث',
    Musculoskeletal: 'العظام والمفاصل',
    Genitourinary: 'المسالك البولية',
    Neoplasms: 'الأورام',
    Other: 'أخرى',
  },
};

const IMPACT_LABELS = {
  en: { high: 'HIGH', moderate: 'MODERATE', low: 'LOW' },
  ar: { high: 'مرتفع', moderate: 'متوسط', low: 'منخفض' },
};

function formatFallbackFeature(raw) {
  return raw
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

const I18N = {
  en: {
    appSub: '30-Day Hospital Readmission Risk Prediction for Diabetic Patients',
    tabPredictor: 'Patient Risk Assessment',
    tabAnalytics: 'Data & Models Analysis',
    apiOnline: 'Server Connected',
    apiOffline: 'Server Offline',
    pageTitlePredictor: 'Patient Risk Assessment',
    pageSubPredictor: 'Enter current admission details to calculate 30-day readmission probability.',
    resetForm: 'Reset Form',
    selectPlaceholder: 'Select...',
    pageTitleAnalytics: 'Data & Models Analysis',
    pageSubAnalytics: 'Performance comparison of the three models and top readmission predictors.',
    secDemographics: 'Demographics',
    secDemographicsSub: 'Age bracket, gender, and background',
    secUtilization: 'Hospital Stay & Prior Visits',
    secUtilizationSub: 'Current length of stay and visit history',
    secClinical: 'Labs & Primary Diagnosis',
    secClinicalSub: 'Lab results and admission/discharge details',
    secMeds: 'Diabetes Medications',
    secMedsSub: 'Select medications prescribed to the patient',
    moreMeds: '+ Extra medications',
    lessMeds: '− Hide extra medications',
    ageGroup: 'Age Bracket',
    age1: '0–10 yrs',
    age2: '10–20 yrs',
    age3: '20–30 yrs',
    age4: '30–40 yrs',
    age5: '40–50 yrs',
    age6: '50–60 yrs',
    age7: '60–70 yrs',
    age8: '70–80 yrs',
    age9: '80–90 yrs',
    age10: '90–100 yrs',
    gender: 'Gender',
    race: 'Race / Ethnicity',
    female: 'Female',
    male: 'Male',
    raceCaucasian: 'Caucasian',
    raceAfricanAmerican: 'African American',
    raceHispanic: 'Hispanic',
    raceAsian: 'Asian',
    raceOther: 'Other',
    timeInHospital: 'Length of Stay',
    daysUnit: 'days',
    numProcedures: 'Procedures Count',
    numMedications: 'Active Medications',
    numDiagnoses: 'Total Diagnoses',
    inpatientVisits: 'Prior Inpatient Visits',
    emergencyVisits: 'Prior Emergency Visits',
    outpatientVisits: 'Prior Outpatient Visits',
    admissionType: 'Admission Type',
    admEmergency: 'Emergency / Urgent',
    admElective: 'Elective',
    admOther: 'Other',
    dischargeDisp: 'Discharge Disposition',
    disHome: 'Discharged to Home',
    disFacility: 'Transfer to Care Facility',
    disAma: 'Left Against Medical Advice',
    disOtherFac: 'Other Medical Facility',
    disUnknown: 'Other / Unknown',
    maxGlu: 'Max Glucose Serum',
    a1c: 'HbA1c Result',
    labNone: 'Not Tested',
    labNorm: 'Normal',
    a1cAbove7: 'Above 7%',
    a1cAbove8: 'Above 8% (High)',
    gluAbove200: 'Above 200 mg/dL',
    gluAbove300: 'Above 300 mg/dL',
    primaryDiag: 'Primary Diagnosis (ICD-9)',
    diagCirculatory: 'Circulatory & Heart',
    diagRespiratory: 'Respiratory',
    diagDigestive: 'Digestive',
    diagDiabetes: 'Diabetes (250.xx)',
    diagInjury: 'Injury & Poisoning',
    diagMusculo: 'Musculoskeletal',
    diagGenito: 'Genitourinary',
    diagNeoplasms: 'Neoplasms',
    diagOther: 'Other',
    primaryModelLabel: 'Primary Model',
    printReport: 'Print / PDF',
    predictBtn: 'Calculate 30-Day Readmission Probability',
    predicting: 'Calculating...',
    riskResultTitle: '30-Day Readmission Probability',
    tierIdle: 'Awaiting Calculation',
    recIdle: 'Enter patient details and click "Calculate 30-Day Readmission Probability" to run the assessment.',
    driversIdle: 'Key clinical risk drivers will appear after calculation.',
    tierLow: 'Low Risk (Under 35%)',
    tierMod: 'Moderate Risk (35% – 59%)',
    tierHigh: 'High Risk (60% or Higher)',
    recLow: 'Recommendation: Routine outpatient follow-up within 2 to 4 weeks.',
    recMod: 'Recommendation: Review glycemic therapy and schedule a follow-up call within 7 days.',
    recHigh: 'Recommendation: Intensive discharge planning, medication reconciliation, and 48–72h follow-up.',
    modelConsensus: 'Three-Model Comparison',
    divergenceNote: 'Model estimates vary noticeably for this case; treat this result as an indicative estimate rather than a definitive judgment.',
    consensusNote: 'Random Forest is the primary calibrated model (AUC 0.63); Decision Tree and Logistic Regression are shown for comparison and may diverge on complex cases.',
    riskDrivers: 'Key Clinical Risk Drivers',
    recentHistory: 'Recent Assessments',
    clearHistory: 'Clear',
    modelSelectAria: 'Select model',
    kpiEncounters: 'Total Records',
    kpiPatients: 'Unique Patients',
    kpiReadmitRate: 'Readmission Rate (<30d)',
    modelPerfTitle: 'Model Performance Comparison',
    modelPerfSub: 'Evaluation metrics on the test split',
    modelTableNote: 'The highlighted model is the primary model used in the patient risk assessment page.',
    trainingSummaryTitle: 'Training Data Summary',
    trainingSummarySub: 'Quick overview of the dataset',
    cohortChartsTitle: 'Readmission Rate by Age & Diagnosis',
    cohortChartsSub: 'Observed 30-day readmission percentage across unique patients',
    featImpTitle: 'Top Predictive Features',
    featImpSub: 'Feature importance in the selected model',
    ageChartTitle: 'By Age Bracket',
    diagChartTitle: 'By Primary Diagnosis',
    overallAvgLabel: 'Overall average',
    colModel: 'Model',
    colAcc: 'Accuracy',
    colPrec: 'Precision',
    colRec: 'Recall',
    colF1: 'F1',
    colAuc: 'AUC',
    footerDisclaimer: 'This tool is for clinical decision support only and does not replace the treating physician’s judgment.',
  },
  ar: {
    appSub: 'التنبؤ بخطر إعادة دخول مرضى السكري إلى المستشفى خلال 30 يومًا',
    tabPredictor: 'تقييم خطر المريض',
    tabAnalytics: 'تحليل البيانات والنماذج',
    apiOnline: 'السيرفر متصل',
    apiOffline: 'السيرفر غير متصل',
    pageTitlePredictor: 'تقييم خطر المريض',
    pageSubPredictor: 'أدخل بيانات الدخول الحالي للمريض لحساب احتمالية إعادة دخوله خلال 30 يومًا.',
    resetForm: 'إعادة ضبط النموذج',
    selectPlaceholder: 'اختر...',
    pageTitleAnalytics: 'تحليل البيانات والنماذج',
    pageSubAnalytics: 'مقارنة أداء النماذج الثلاثة والعوامل الأكثر تأثيرًا في إعادة الدخول.',
    secDemographics: 'البيانات الشخصية',
    secDemographicsSub: 'الفئة العمرية والنوع والخلفية',
    secUtilization: 'الإقامة والزيارات السابقة',
    secUtilizationSub: 'مدة الإقامة الحالية وتاريخ الزيارات',
    secClinical: 'التحاليل والتشخيص الرئيسي',
    secClinicalSub: 'نتائج المعمل وبيانات الدخول والخروج',
    secMeds: 'أدوية السكري الموصوفة',
    secMedsSub: 'اختر الأدوية الموصوفة للمريض',
    moreMeds: '+ أدوية إضافية',
    lessMeds: '− إخفاء الأدوية الإضافية',
    ageGroup: 'الفئة العمرية',
    age1: '0–10 سنوات',
    age2: '10–20 سنة',
    age3: '20–30 سنة',
    age4: '30–40 سنة',
    age5: '40–50 سنة',
    age6: '50–60 سنة',
    age7: '60–70 سنة',
    age8: '70–80 سنة',
    age9: '80–90 سنة',
    age10: '90–100 سنة',
    gender: 'النوع',
    race: 'العرق / الخلفية',
    female: 'أنثى',
    male: 'ذكر',
    raceCaucasian: 'قوقازي',
    raceAfricanAmerican: 'أمريكي من أصل أفريقي',
    raceHispanic: 'هسباني',
    raceAsian: 'آسيوي',
    raceOther: 'أخرى',
    timeInHospital: 'مدة الإقامة',
    daysUnit: 'يوم',
    numProcedures: 'عدد الإجراءات الطبية',
    numMedications: 'عدد الأدوية الحالية',
    numDiagnoses: 'عدد التشخيصات',
    inpatientVisits: 'زيارات التنويم السابقة',
    emergencyVisits: 'زيارات الطوارئ السابقة',
    outpatientVisits: 'زيارات العيادات الخارجية',
    admissionType: 'نوع الدخول',
    admEmergency: 'طوارئ / عاجل',
    admElective: 'اختياري',
    admOther: 'أخرى',
    dischargeDisp: 'حالة الخروج',
    disHome: 'خروج إلى المنزل',
    disFacility: 'نقل إلى منشأة رعاية',
    disAma: 'خروج على مسؤولية المريض',
    disOtherFac: 'منشأة طبية أخرى',
    disUnknown: 'أخرى / غير محدد',
    maxGlu: 'أعلى قياس جلوكوز',
    a1c: 'نتيجة السكر التراكمي A1C',
    labNone: 'لم يُجرَ التحليل',
    labNorm: 'طبيعي',
    a1cAbove7: 'أعلى من 7%',
    a1cAbove8: 'أعلى من 8% (مرتفع)',
    gluAbove200: 'أعلى من 200 mg/dL',
    gluAbove300: 'أعلى من 300 mg/dL',
    primaryDiag: 'التشخيص الرئيسي (ICD-9)',
    diagCirculatory: 'الجهاز الدوري والقلب',
    diagRespiratory: 'الجهاز التنفسي',
    diagDigestive: 'الجهاز الهضمي',
    diagDiabetes: 'السكري ومضاعفاته (250.xx)',
    diagInjury: 'إصابات وحوادث',
    diagMusculo: 'العظام والمفاصل',
    diagGenito: 'المسالك البولية',
    diagNeoplasms: 'الأورام',
    diagOther: 'أخرى',
    primaryModelLabel: 'النموذج الأساسي',
    printReport: 'طباعة / PDF',
    predictBtn: 'احسب احتمالية إعادة الدخول خلال 30 يومًا',
    predicting: 'جاري الحساب...',
    riskResultTitle: 'احتمالية إعادة الدخول خلال 30 يومًا',
    tierIdle: 'في انتظار الحساب',
    recIdle: 'أدخل بيانات المريض ثم اضغط على زر «احسب احتمالية إعادة الدخول خلال 30 يومًا» لعرض التقييم.',
    driversIdle: 'ستظهر أبرز العوامل السريرية المؤثرة بعد إجراء الحساب.',
    tierLow: 'خطورة منخفضة (أقل من 35%)',
    tierMod: 'خطورة متوسطة (35% – 59%)',
    tierHigh: 'خطورة مرتفعة (60% فأكثر)',
    recLow: 'التوصية: متابعة روتينية بالعيادة الخارجية خلال 2 إلى 4 أسابيع.',
    recMod: 'التوصية: مراجعة خطة علاج السكري ومتابعة هاتفية خلال 7 أيام بعد الخروج.',
    recHigh: 'التوصية: تخطيط خروج مكثف، مراجعة الأدوية، وموعد متابعة خلال 48–72 ساعة.',
    modelConsensus: 'مقارنة النماذج الثلاثة',
    divergenceNote: 'تتباين تقديرات النماذج لهذه الحالة؛ يُرجى التعامل مع النتيجة كتقدير استرشادي وليس حكمًا نهائيًا.',
    consensusNote: 'يُعد نموذج Random Forest المرجع الأساسي (AUC 0.63)؛ وقد تختلف نتائج Decision Tree وLogistic Regression في الحالات المعقدة.',
    riskDrivers: 'أبرز العوامل السريرية المؤثرة',
    recentHistory: 'التقييمات الأخيرة',
    clearHistory: 'مسح',
    modelSelectAria: 'اختر النموذج',
    kpiEncounters: 'عدد السجلات',
    kpiPatients: 'المرضى الفريدين',
    kpiReadmitRate: 'نسبة إعادة الدخول',
    modelPerfTitle: 'مقارنة أداء النماذج',
    modelPerfSub: 'مقاييس التقييم على بيانات الاختبار',
    modelTableNote: 'النموذج المظلل هو النموذج الأساسي المستخدم في صفحة تقييم المريض.',
    trainingSummaryTitle: 'ملخص بيانات التدريب',
    trainingSummarySub: 'نظرة سريعة على مجموعة البيانات',
    cohortChartsTitle: 'توزيع إعادة الدخول حسب العمر والتشخيص',
    cohortChartsSub: 'النسبة الفعلية لإعادة الدخول خلال 30 يومًا في مجموعة البيانات',
    featImpTitle: 'أهم العوامل المؤثرة',
    featImpSub: 'أهمية المتغيرات في النموذج المختار',
    ageChartTitle: 'حسب الفئة العمرية',
    diagChartTitle: 'حسب التشخيص الرئيسي',
    overallAvgLabel: 'المتوسط العام',
    colModel: 'النموذج',
    colAcc: 'Accuracy',
    colPrec: 'Precision',
    colRec: 'Recall',
    colF1: 'F1',
    colAuc: 'AUC',
    footerDisclaimer: 'هذه الأداة لدعم القرار السريري فقط، ولا تغني عن تقدير الطبيب المعالج.',
  },
};

let currentLang = 'ar';
let showExtraMeds = false;
let lastPrediction = null;
let analyticsData = null;
let debounceTimer = null;

function setStatus(online) {
  const pill = document.getElementById('statusPill');
  const dot = document.getElementById('statusDot');
  const txt = document.getElementById('statusText');
  pill.classList.toggle('is-offline', !online);
  dot.classList.toggle('offline', !online);
  const key = online ? 'apiOnline' : 'apiOffline';
  txt.setAttribute('data-i18n', key);
  txt.textContent = I18N[currentLang][key];
}

function showError(msg) {
  const banner = document.getElementById('errorBanner');
  if (!msg) {
    banner.hidden = true;
    banner.textContent = '';
  } else {
    banner.hidden = false;
    banner.textContent = msg;
  }
}

function applyTranslations() {
  const t = I18N[currentLang];
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
  document.getElementById('appRoot').setAttribute('dir', currentLang === 'ar' ? 'rtl' : 'ltr');
  document.getElementById('langToggle').textContent = currentLang === 'en' ? 'عربي' : 'EN';

  const impSelect = document.getElementById('impModelSelect');
  if (impSelect) impSelect.setAttribute('aria-label', t.modelSelectAria);

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (t[key]) el.textContent = t[key];
  });

  const extraBtn = document.getElementById('toggleExtraMeds');
  extraBtn.textContent = showExtraMeds ? t.lessMeds : t.moreMeds;

  if (lastPrediction) renderPrediction(lastPrediction);
  else resetPredictionView();
  if (analyticsData) renderAnalytics();
  renderHistory();
}

function schedulePrediction() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(runPrediction, 220);
}

function buildMedicationChips() {
  const container = document.getElementById('medGrid');
  container.innerHTML = '';
  ALL_MEDS.forEach((med) => {
    const isExtra = EXTRA_MEDS.includes(med);
    const active = !!DEFAULT_MEDS[med];
    const label = document.createElement('label');
    label.className = `chip ${active ? 'active' : ''} ${isExtra ? 'extra-med' : ''}`;
    if (isExtra && !showExtraMeds) label.hidden = true;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.name = `med_${med}`;
    checkbox.value = med;
    checkbox.checked = active;
    checkbox.addEventListener('change', () => {
      label.classList.toggle('active', checkbox.checked);
    });

    const span = document.createElement('span');
    span.textContent = med;

    label.appendChild(checkbox);
    label.appendChild(span);
    container.appendChild(label);
  });
}

function resetForm() {
  Object.entries(DEFAULT_FORM_VALUES).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  });

  ALL_MEDS.forEach((med) => {
    const cb = document.querySelector(`input[name="med_${med}"]`);
    if (cb) {
      cb.checked = !!DEFAULT_MEDS[med];
      cb.closest('.chip')?.classList.toggle('active', cb.checked);
    }
  });

  showExtraMeds = false;
  document.querySelectorAll('.extra-med').forEach((el) => {
    el.hidden = true;
  });
  document.getElementById('toggleExtraMeds').textContent = I18N[currentLang].moreMeds;

  resetPredictionView();
}

function resetPredictionView() {
  lastPrediction = null;
  const t = I18N[currentLang];

  const gaugeFill = document.getElementById('gaugeFill');
  gaugeFill.style.strokeDasharray = '0 100';
  gaugeFill.style.stroke = '#0F9A6E';

  document.getElementById('gaugePercent').textContent = '0%';

  const badge = document.getElementById('tierBadge');
  badge.className = 'tier-badge tier-idle';
  badge.textContent = t.tierIdle;

  const marker = document.getElementById('thresholdMarker');
  if (marker) marker.style.left = '0%';

  document.getElementById('recommendationBox').textContent = t.recIdle;

  const consensusEl = document.getElementById('consensusList');
  consensusEl.innerHTML = Object.keys(MODEL_NAMES)
    .map(
      (mId) => `
      <div class="mrow">
        <span class="mrow-name" dir="ltr" style="font-weight:${mId === 'random_forest' ? 700 : 500}">${MODEL_NAMES[mId]}</span>
        <div class="trk"><div class="fill" style="width:0%;background:#0F9A6E"></div></div>
        <b class="mrow-val" dir="ltr">0%</b>
      </div>
    `
    )
    .join('');

  const divNote = document.getElementById('divergenceNote');
  if (divNote) {
    divNote.hidden = true;
    divNote.textContent = '';
  }

  document.getElementById('driversList').innerHTML = `
    <div class="fac"><p style="margin:0">${t.driversIdle}</p></div>
  `;
}

function collectFormPayload() {
  const medications = {};
  ALL_MEDS.forEach((med) => {
    const cb = document.querySelector(`input[name="med_${med}"]`);
    medications[med] = cb ? cb.checked : false;
  });

  return {
    age_group: Number(document.getElementById('age_group').value),
    gender: document.getElementById('gender').value,
    race: document.getElementById('race').value,
    time_in_hospital: Number(document.getElementById('time_in_hospital').value) || 0,
    num_procedures: Number(document.getElementById('num_procedures').value) || 0,
    num_medications: Number(document.getElementById('num_medications').value) || 0,
    number_outpatient: Number(document.getElementById('number_outpatient').value) || 0,
    number_emergency: Number(document.getElementById('number_emergency').value) || 0,
    number_inpatient: Number(document.getElementById('number_inpatient').value) || 0,
    number_diagnoses: Number(document.getElementById('number_diagnoses').value) || 0,
    admission_type_id: Number(document.getElementById('admission_type_id').value),
    discharge_disposition_id: Number(document.getElementById('discharge_disposition_id').value),
    admission_source_id: 7,
    max_glu_serum: document.getElementById('max_glu_serum').value,
    A1Cresult: document.getElementById('A1Cresult').value,
    primary_diag_category: Number(document.getElementById('primary_diag_category').value),
    medications,
    model_id: 'random_forest',
  };
}

function renderPrediction(data) {
  lastPrediction = data;
  const t = I18N[currentLang];
  const prob = Math.max(0, Math.min(100, data.probability));

  const colorMap = { low: '#0F9A6E', moderate: '#C2700A', high: '#DC2626' };
  const tierColor = colorMap[data.risk_tier] || '#0F9A6E';

  const gaugeFill = document.getElementById('gaugeFill');
  gaugeFill.style.strokeDasharray = `${prob} 100`;
  gaugeFill.style.stroke = tierColor;
  gaugeFill.style.transition = 'stroke-dasharray 0.55s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.25s ease';

  document.getElementById('gaugePercent').textContent = `${prob.toFixed(1)}%`;

  const badge = document.getElementById('tierBadge');
  badge.className = `tier-badge tier-${data.risk_tier}`;
  badge.textContent =
    data.risk_tier === 'high' ? t.tierHigh : data.risk_tier === 'moderate' ? t.tierMod : t.tierLow;

  const marker = document.getElementById('thresholdMarker');
  if (marker) {
    marker.style.left = `${prob}%`;
  }

  const recBox = document.getElementById('recommendationBox');
  recBox.textContent =
    data.risk_tier === 'high' ? t.recHigh : data.risk_tier === 'moderate' ? t.recMod : t.recLow;

  const consensusEl = document.getElementById('consensusList');
  consensusEl.innerHTML = '';
  const modelEntries = Object.keys(data.all_models);
  modelEntries.forEach((mId) => {
    const item = data.all_models[mId];
    const barColor = item.probability >= 60 ? '#DC2626' : item.probability >= 35 ? '#C2700A' : '#0F9A6E';

    const row = document.createElement('div');
    row.className = 'mrow';
    row.innerHTML = `
      <span class="mrow-name" dir="ltr" style="font-weight:${mId === data.model_id ? 700 : 500}">${MODEL_NAMES[mId]}</span>
      <div class="trk">
        <div class="fill" style="width:${item.probability}%;background:${barColor}"></div>
      </div>
      <b class="mrow-val" dir="ltr">${item.probability}%</b>
    `;
    consensusEl.appendChild(row);
  });

  const divNote = document.getElementById('divergenceNote');
  if (divNote) {
    const probs = modelEntries.map((mId) => Number(data.all_models[mId].probability));
    const spread = probs.length > 1 ? Math.max(...probs) - Math.min(...probs) : 0;
    if (spread >= 15) {
      divNote.textContent = t.divergenceNote;
      divNote.hidden = false;
    } else {
      divNote.hidden = true;
      divNote.textContent = '';
    }
  }

  const driversEl = document.getElementById('driversList');
  driversEl.innerHTML = '';
  const impactMap = IMPACT_LABELS[currentLang] || IMPACT_LABELS.en;
  data.drivers.forEach((drv) => {
    const card = document.createElement('div');
    card.className = 'fac';
    card.innerHTML = `
      <div class="fac-top">
        <b>${currentLang === 'ar' ? drv.factor_ar : drv.factor}</b>
        <span class="tag tag-${drv.impact}">${impactMap[drv.impact] || drv.impact}</span>
      </div>
      <p>${currentLang === 'ar' ? drv.detail_ar : drv.detail}</p>
    `;
    driversEl.appendChild(card);
  });
}

function renderAnalytics() {
  if (!analyticsData) return;
  const t = I18N[currentLang];
  const { cohort_summary: cs, model_metrics: models } = analyticsData;

  document.getElementById('kpiStrip').innerHTML = `
    <div class="st">
      <div class="st-label">${t.kpiEncounters}</div>
      <div class="st-val" dir="ltr">${cs.raw_encounters.toLocaleString()}</div>
    </div>
    <div class="st">
      <div class="st-label">${t.kpiPatients}</div>
      <div class="st-val" dir="ltr">${cs.unique_patients.toLocaleString()}</div>
    </div>
    <div class="st">
      <div class="st-label">${t.kpiReadmitRate}</div>
      <div class="st-val" dir="ltr">${cs.readmission_rate_pct}%</div>
    </div>
  `;

  document.getElementById('metricsTableBody').innerHTML = models
    .map((m) => {
      const f1 =
        m.precision + m.recall > 0
          ? (2 * m.precision * m.recall) / (m.precision + m.recall)
          : 0;
      return `
      <tr class="${m.id === 'random_forest' ? 'primary-row' : ''}">
        <th scope="row" dir="ltr">${m.name}</th>
        <td>${m.accuracy.toFixed(2)}</td>
        <td>${m.precision.toFixed(2)}</td>
        <td>${m.recall.toFixed(2)}</td>
        <td>${f1.toFixed(2)}</td>
        <td>${m.roc_auc.toFixed(2)}</td>
      </tr>
    `;
    })
    .join('');

  renderFeatureImportances();

  const avgRate = Number(cs.readmission_rate_pct) || 9.07;
  const avgLegendHtml = `
    <div class="chart-avg-legend">
      <span class="chart-avg-swatch" aria-hidden="true"></span>
      <span>${t.overallAvgLabel}: <b dir="ltr">${avgRate}%</b></span>
    </div>
  `;

  const sortedAge = [...cs.age_breakdown].sort((a, b) => b.readmit_rate - a.readmit_rate);
  const maxAge = Math.max(...sortedAge.map((a) => a.readmit_rate), avgRate, 1);
  const ageAvgLeft = Math.min(100, (avgRate / maxAge) * 100);
  document.getElementById('ageBars').innerHTML =
    avgLegendHtml +
    `<div class="cohort-chart">${sortedAge
      .map((row, idx) => {
        const ageRange = row.age_group.replace('-', '–');
        const ageText =
          currentLang === 'ar'
            ? row.age_group === '0-10'
              ? `${ageRange} سنوات`
              : `${ageRange} سنة`
            : `${ageRange} yrs`;
        const barColor = idx === 0 ? '#0E7C86' : '#9ABEC4';
        return `
      <div class="frow">
        <span class="frow-label">${ageText}</span>
        <div class="trk">
          <div class="fill" style="width:${Math.max(4, (row.readmit_rate / maxAge) * 100)}%;background:${barColor}"></div>
          <span class="trk-avg-line" style="left:${ageAvgLeft}%" title="${t.overallAvgLabel}: ${avgRate}%"></span>
        </div>
        <b dir="ltr">${row.readmit_rate}%</b>
      </div>
    `;
      })
      .join('')}</div>`;

  const sortedDiag = [...cs.diag_breakdown].sort((a, b) => b.readmit_rate - a.readmit_rate);
  const maxDiag = Math.max(...sortedDiag.map((d) => d.readmit_rate), avgRate, 1);
  const diagAvgLeft = Math.min(100, (avgRate / maxDiag) * 100);
  const diagLabels = currentLang === 'ar' ? DIAG_LABELS.ar : {};
  document.getElementById('diagBars').innerHTML =
    avgLegendHtml +
    `<div class="cohort-chart">${sortedDiag
      .map((row, idx) => {
        const barColor = idx === 0 ? '#0E7C86' : '#9ABEC4';
        return `
      <div class="frow">
        <span class="frow-label">${diagLabels[row.category] || row.category}</span>
        <div class="trk">
          <div class="fill" style="width:${Math.max(4, (row.readmit_rate / maxDiag) * 100)}%;background:${barColor}"></div>
          <span class="trk-avg-line" style="left:${diagAvgLeft}%" title="${t.overallAvgLabel}: ${avgRate}%"></span>
        </div>
        <b dir="ltr">${row.readmit_rate}%</b>
      </div>
    `;
      })
      .join('')}</div>`;
}

function renderFeatureImportances() {
  if (!analyticsData) return;
  const modelId = document.getElementById('impModelSelect').value;
  const items = (analyticsData.feature_importances[modelId] || []).slice(0, 7);
  const maxImp = Math.max(...items.map((i) => i.importance), 0.01);
  const labels = FEATURE_LABELS[currentLang] || FEATURE_LABELS.en;

  document.getElementById('featureImpBars').innerHTML = items
    .map((item, idx) => {
      const pct = Math.max(6, (item.importance / maxImp) * 100);
      const barColor = idx < 2 ? '#0E7C86' : idx < 5 ? '#3A9AA3' : '#8DC3C9';
      const label =
        labels[item.feature] ||
        FEATURE_LABELS.en[item.feature] ||
        formatFallbackFeature(item.feature);
      return `
      <div class="frow">
        <span class="frow-label" title="${label}">${label}</span>
        <div class="trk">
          <div class="fill" style="width:${pct}%;background:${barColor}"></div>
        </div>
        <b dir="ltr">${(item.importance * 100).toFixed(1)}%</b>
      </div>
    `;
    })
    .join('');
}

const HISTORY_KEY = 'diabcare_history_v1';

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistoryEntry(payload, data) {
  const ageSelect = document.getElementById('age_group');
  const ageLabel = ageSelect?.selectedOptions?.[0]?.textContent || '';
  const entry = {
    ageLabel,
    stay: payload.time_in_hospital,
    inpatient: payload.number_inpatient,
    a1c: payload.A1Cresult,
    prob: data.probability,
    tier: data.risk_tier,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
  const list = [entry, ...loadHistory()].slice(0, 5);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  } catch {}
  renderHistory();
}

function clearHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {}
  renderHistory();
}

function formatHistoryAge(rawLabel) {
  const match = String(rawLabel || '').match(/(\d+)\s*[-–]\s*(\d+)/);
  if (!match) return rawLabel || '';
  const range = `${match[1]}–${match[2]}`;
  if (currentLang === 'ar') {
    return match[1] === '0' ? `${range} سنوات` : `${range} سنة`;
  }
  return `${range} yrs`;
}

function renderHistory() {
  const section = document.getElementById('historySection');
  const listEl = document.getElementById('historyList');
  if (!section || !listEl) return;

  const items = loadHistory();
  if (!items.length) {
    section.hidden = true;
    listEl.innerHTML = '';
    return;
  }

  section.hidden = false;
  listEl.innerHTML = items
    .map((it) => {
      const ageText = formatHistoryAge(it.ageLabel);
      const summary =
        currentLang === 'ar'
          ? `${ageText} • إقامة ${it.stay} ي • تنويم ${it.inpatient}`
          : `${ageText} • ${it.stay}d stay • ${it.inpatient} inp`;
      return `
      <div class="history-item">
        <div class="history-meta">
          <span class="history-summary">${summary}</span>
          <span class="history-time" dir="ltr">${it.time} • A1C: ${it.a1c}</span>
        </div>
        <span class="history-score tier-${it.tier}" dir="ltr">${it.prob}%</span>
      </div>
    `;
    })
    .join('');
}

async function runPrediction(fromButton = false) {
  const btn = document.getElementById('predictBtn');
  const btnText = btn.querySelector('span');
  btn.disabled = true;
  btnText.textContent = I18N[currentLang].predicting;
  showError('');

  const payload = collectFormPayload();
  try {
    const res = await fetch('/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    setStatus(true);
    renderPrediction(data);

    if (fromButton) {
      saveHistoryEntry(payload, data);
      const panel = document.getElementById('resultPanel');
      panel.classList.remove('is-updated');
      void panel.offsetWidth;
      panel.classList.add('is-updated');
      setTimeout(() => panel.classList.remove('is-updated'), 650);
      if (window.scrollY > 120 && window.innerWidth <= 980) {
        panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  } catch (err) {
    setStatus(false);
    showError(
      currentLang === 'ar'
        ? 'تعذر الاتصال بسيرفر التنبؤ. تأكد من تشغيل python -m src.app.'
        : 'Could not reach prediction API. Make sure python -m src.app is running.'
    );
  } finally {
    btn.disabled = false;
    btnText.textContent = I18N[currentLang].predictBtn;
  }
}

async function loadAnalytics() {
  try {
    const res = await fetch('/api/analytics');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    analyticsData = await res.json();
    setStatus(true);
    renderAnalytics();
  } catch (err) {
    setStatus(false);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  buildMedicationChips();
  applyTranslations();

  const form = document.getElementById('predictForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    runPrediction(true);
  });

  document.getElementById('resetFormBtn').addEventListener('click', resetForm);
  document.getElementById('clearHistoryBtn').addEventListener('click', clearHistory);

  document.getElementById('toggleExtraMeds').addEventListener('click', () => {
    showExtraMeds = !showExtraMeds;
    document.querySelectorAll('.extra-med').forEach((el) => {
      el.hidden = !showExtraMeds;
    });
    const t = I18N[currentLang];
    document.getElementById('toggleExtraMeds').textContent = showExtraMeds ? t.lessMeds : t.moreMeds;
  });

  document.getElementById('printBtn').addEventListener('click', () => window.print());

  document.getElementById('langToggle').addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'ar' : 'en';
    applyTranslations();
  });

  document.getElementById('impModelSelect').addEventListener('change', renderFeatureImportances);

  document.querySelectorAll('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      document.querySelectorAll('.tab').forEach((b) => b.classList.remove('on'));
      btn.classList.add('on');

      const isPredictor = target === 'predictor';
      document.getElementById('predictorView').hidden = !isPredictor;
      document.getElementById('predictorHeader').hidden = !isPredictor;
      document.getElementById('analyticsView').hidden = isPredictor;
      document.getElementById('analyticsHeader').hidden = isPredictor;
    });
  });

  loadAnalytics();
  resetPredictionView();
  renderHistory();
});
