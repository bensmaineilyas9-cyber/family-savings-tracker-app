import type { Locale } from './config'

const ar = {
  appName: 'صندوق',
  appTagline: 'صندوق الادخار العائلي',
  appDescription:
    'السجل المشترك لصندوق ادخار العائلة: الالتزامات الشهرية، والمساهمات بالدينار الجزائري (دج)، والمدفوعات المُصادَق عليها.',
  sidebarNote:
    '«صندوق» هو صندوق العائلة المشترك. جميع المبالغ بالدينار الجزائري (دج).',
  mainNavAria: 'التنقل الرئيسي',
  languageLabel: 'اللغة',
  metaSiteTitle: 'صندوق — صندوق الادخار العائلي',
  metaTitleTemplate: '%s · صندوق',

  navDashboard: 'لوحة التحكم',
  navDashboardShort: 'الرئيسية',
  navMembers: 'الأعضاء',
  navCommitments: 'الالتزامات',
  navContributions: 'المساهمات',
  navWithdrawals: 'السحوبات',
  navWithdrawalsShort: 'السحب',
  navHistory: 'السجل',

  metaDashboard: 'لوحة التحكم',
  metaMembers: 'الأعضاء',
  metaCommitments: 'الالتزامات الشهرية',
  metaContributions: 'المساهمات',
  metaWithdrawals: 'السحوبات',
  metaHistory: 'السجل',
  metaProfile: 'الملف الشخصي',

  cancel: 'إلغاء',
  close: 'إغلاق',
  save: 'حفظ',
  saved: 'محفوظ',
  optional: '(اختياري)',
  required: '(مطلوب)',

  dashboardTitle: 'صندوق العائلة',
  dashboardDesc: 'ما ادّخرناه معًا، وكيف تسير تعهّدات هذا الشهر.',
  recordContribution: 'تسجيل مساهمة',
  fundOverviewAria: 'نظرة عامة على الصندوق',
  collectedThisMonth: 'المحصّل هذا الشهر',
  pendingAwaitingApproval: '{amount} ما تزال بانتظار المصادقة.',
  validatedSoFar: '{count} حتى الآن.',
  expectedThisMonth: 'المتوقع هذا الشهر',
  pledgesThisMonth: '{count} هذا الشهر.',
  fulfillmentRate: 'نسبة الوفاء',
  fulfillmentCaption: 'التعهّدات المكتملة: {met} من {total}.',
  fulfillmentProgressAria: 'نسبة تحصيل المساهمات المتوقعة لهذا الشهر',
  awaitingApproval: 'بانتظار المصادقة',
  pendingReviewCount: '{count} بانتظار المراجعة.',
  nothingPending: 'لا شيء بانتظار المراجعة.',
  detailsAria: 'التفاصيل',

  totalSavings: 'إجمالي المدخرات المتراكمة',
  netBalance: 'الرصيد الصافي',
  totalWithdrawn: 'إجمالي المسحوبات',
  approved: 'مُصادَق عليها',
  pendingApproval: 'بانتظار المصادقة',
  heroBarAria: '{available} متاح، {pending} بانتظار المصادقة',
  heroSummary: '{contributions} من {members}{since}.',
  heroSince: '، منذ {month}',

  commitmentsProgress: 'تقدّم الالتزامات',
  commitmentsProgressDesc: 'كيف يتقدّم كل عضو نحو الوفاء بتعهّده لشهر {month}.',
  viewCommitments: 'عرض التعهّدات',
  noActiveMembersYet: 'لا يوجد أعضاء نشطون بعد',
  noActiveMembersYetDesc: 'أضف أفراد العائلة المشاركين في الصندوق لبدء متابعة التعهّدات.',
  monthlyProgressAria: '{name}: تم تحصيل {percent}% من تعهّد هذا الشهر',
  pendingInline: '+{amount} قيد الانتظار',
  noMonthlyPledge: 'لم يتم إعلان أي تعهّد شهري بعد.',

  recentContributions: 'أحدث المساهمات',
  recentContributionsDesc: 'آخر المدفوعات المسجّلة في السجل.',
  viewHistory: 'عرض السجل',
  noContributionsYet: 'لا توجد مساهمات بعد',
  noContributionsYetDesc: 'سجّل أول دفعة وستظهر هنا بمجرد المصادقة عليها.',

  memberShares: 'حصة كل عضو من الرصيد',
  memberSharesDesc: 'نصيب كل عضو من صافي الرصيد الحالي ({total}).',
  memberSharesAria: 'حصص الأعضاء من الرصيد',
  viewMembers: 'عرض الأعضاء',
  noBalanceToShare: 'لا يوجد رصيد موزّع بعد',
  noBalanceToShareDesc: 'بمجرد المصادقة على مساهمة سيظهر نصيب كل عضو هنا.',
  memberShareAria: '{name}: {percent}% من إجمالي الرصيد',

  contributionsDesc:
    'سجّل كل دفعة عند استلامها، ثم صادق عليها بعد استلام النقد أو وصول التحويل.',
  contributionsDescMember:
    'سجّل مساهماتك في الصندوق وتابع حالتها حتى يصادق عليها المسؤول.',
  approvalOverviewAria: 'نظرة عامة على المصادقة',
  pendingForReview: '{count} للمراجعة.',
  approvedThisMonth: 'المُصادَق عليه هذا الشهر',
  paymentsInMonth: '{count} في {month}.',
  pendingThisMonth: 'قيد الانتظار هذا الشهر',
  pendingReviewDesc:
    'مراجعة المسؤول: تأكّد من استلام المبلغ، ثم صادق على الدفعة أو ارفضها مع ذكر السبب. تبقى القيود المرفوضة ظاهرة في السجل.',
  nothingToReview: 'لا يوجد ما يستدعي المراجعة',
  nothingToReviewDesc: 'لا توجد مساهمة بانتظار المصادقة حاليًا.',
  recentSixDesc: 'أحدث ستة قيود مسجّلة في السجل.',
  firstContributionHint: 'سجّل أول دفعة لفتح السجل.',

  withdrawalsDesc:
    'سجّل المبالغ التي سحبها الأعضاء من الصندوق. يُخصم كل سحب فورًا من رصيد العضو المتاح.',
  recordWithdrawal: 'تسجيل سحب',
  withdrawalRecords: 'سجلات السحوبات',
  withdrawalRecordsDesc: 'جميع عمليات السحب المسجّلة، الأحدث أولًا.',
  noWithdrawalsYet: 'لا توجد عمليات سحب بعد',
  noWithdrawalsYetDesc: 'سجّل أول عملية سحب لتظهر هنا.',
  withdrawnThisMonth: 'المسحوب هذا الشهر',
  remainingFundBalance: 'الرصيد المتبقي في الصندوق',
  remainingBalanceCaption: 'بعد خصم جميع السحوبات.',
  withdrawalsOverviewAria: 'نظرة عامة على السحوبات',
  withdrawalsInMonth: '{count} في {month}.',
  withdrawalsCountTotal: '{count} في الإجمالي.',

  historyDesc:
    'جميع المساهمات والسحوبات المسجّلة في صندوق العائلة، الأحدث أولًا. صفِّ النتائج حسب العضو أو الشهر أو النوع أو طريقة الدفع أو الحالة.',
  allMembers: 'كل الأعضاء',
  allMonths: 'كل الأشهر',
  allMethods: 'كل الطرق',
  allStatuses: 'كل الحالات',
  allTypes: 'كل الأنواع',
  typeContribution: 'مساهمة',
  typeWithdrawal: 'سحب',
  historyRecords: 'سجل الحركات',
  filteredByCurrent: 'حسب عوامل التصفية الحالية',
  inTotal: 'في الإجمالي',
  historySummary:
    '{entries} {scope} · {approved} مُصادَق عليها · {pending} قيد الانتظار · {withdrawn} مسحوبة',
  noMatchingContributions: 'لا توجد حركات مطابقة',
  noFilterMatchDesc: 'لا شيء يطابق عوامل التصفية الحالية. جرّب مسح أحدها.',
  historyEmptyDesc: 'بمجرد تسجيل مساهمة أو سحب ستظهر هنا.',

  filterMember: 'العضو',
  filterMonth: 'الشهر',
  filterType: 'النوع',
  filterMethod: 'طريقة الدفع',
  filterStatus: 'الحالة',
  clearFilters: 'مسح عوامل التصفية',

  membersDesc:
    'الأعضاء النشطون: {active} · إجمالي التعهّدات الشهرية: {total}. الأعضاء الذين يوقفون مشاركتهم يبقون في السجل بكامل تاريخهم.',
  noMembersYet: 'لا يوجد أعضاء بعد',
  noMembersYetDesc: 'أضف الأشخاص المشاركين في صندوق العائلة، بدءًا بربّ الأسرة.',
  familyMembersAria: 'أفراد العائلة',
  inactive: 'غير نشط',
  joinedIn: 'انضم في {month}',
  monthlyPledge: 'التعهّد الشهري',
  totalContributions: 'إجمالي المساهمات',
  addMember: 'إضافة عضو',

  editMemberTitle: 'تعديل {name}',
  addFamilyMember: 'إضافة فرد من العائلة',
  editMemberDesc: 'حدّث البيانات الظاهرة في سجل الصندوق.',
  addMemberDesc: 'يعلن الأعضاء تعهّدًا شهريًا ويسجّلون مساهماتهم.',
  fullName: 'الاسم الكامل',
  namePlaceholder: 'مثال: كريم بن علي',
  monthlyPledgeCurrencyOptional: '(دج، اختياري)',
  example10000: 'مثال: 10000',
  monthlyHelp: 'يحدّد تعهّد هذا الشهر، ويمكن تغييره في أي وقت من صفحة الالتزامات.',
  saveChanges: 'حفظ التغييرات',
  addMemberSubmit: 'إضافة العضو',

  memberActionsAria: 'إجراءات {name}',
  editInfo: 'تعديل البيانات',
  setInactive: 'تعيين كغير نشط',
  reactivate: 'إعادة تفعيل العضو',

  commitmentsDesc:
    'يعلن كل عضو المبلغ الذي ينوي ادّخاره هذا الشهر. يبقى التعهّد ساريًا حتى يغيّره صاحبه.',
  monthSummaryAria: 'ملخّص الشهر',
  totalExpected: 'إجمالي المتوقع',
  declaredAndCarried: 'المعلن: {declared} · المُرحّل: {carried}',
  collected: 'المحصّل',
  pendingApprovalAmount: '{amount} دج ما زالت بانتظار المصادقة.',
  fulfillmentProgressLabel: 'نسبة الوفاء بتعهّدات هذا الشهر',
  commitmentsForMonth: 'تعهّدات {month}',
  commitmentsTableDesc:
    'عدّل مبلغ العضو الشهري ثم احفظه. يحتفظ كل شهر بسجلّه الخاص، لذا تعديل {month} لا يغيّر أي شهر آخر.',
  noActiveMembers: 'لا يوجد أعضاء نشطون',
  noActiveMembersDesc: 'أضف أفراد العائلة من صفحة الأعضاء لبدء إعلان التعهّدات.',
  commitmentAria: '{name}: تم تحصيل {percent}% من التعهّد',

  commitmentAmountAria: 'التعهّد الشهري بالدينار',
  declarePledge: 'تعهّد',
  declaredThisMonth: 'معلن لهذا الشهر.',
  carriedFrom: 'مُرحّل من {sourceMonth}.',
  noPledgeYet: 'لم يُعلن أي تعهّد بعد.',

  viewMonthAria: 'عرض {month}',
  backToThisMonth: 'العودة إلى هذا الشهر',

  colDate: 'التاريخ',
  colMember: 'العضو',
  colType: 'النوع',
  colDetails: 'التفاصيل',
  colNote: 'ملاحظة',
  colMethod: 'الطريقة',
  colStatus: 'الحالة',
  colAmount: 'المبلغ',
  viewReceipt: 'عرض الوصل',
  viewReceiptAria: 'عرض وصل دفع {name} بتاريخ {date}',
  unitKb: 'ك.ب',
  unitMb: 'م.ب',

  methodCash: 'نقدًا',
  methodTransfer: 'تحويل بنكي',

  statusApproved: 'مُصادَق عليها',
  statusRejected: 'مرفوضة',
  statusPending: 'قيد الانتظار',
  statusCompleted: 'مكتمل',
  commitmentMet: 'تم الوفاء بالتعهّد',
  commitmentPendingReview: 'بانتظار المراجعة',
  commitmentPartial: 'جزئي',
  commitmentUnpaid: 'لم يُدفع بعد',
  commitmentMissed: 'فائت',
  commitmentNone: 'بدون تعهّد',

  rejectContributionTitle: 'رفض هذه المساهمة؟',
  rejectContributionDesc:
    'سيتم رفض دفعة {name} بقيمة {amount} بتاريخ {date}. يبقى القيد ظاهرًا في السجل.',
  reasonLabel: 'السبب',
  rejectPlaceholder: 'مثال: قيد مكرر — سبق تسجيل هذه الدفعة.',
  rejectSubmit: 'رفض المساهمة',
  approve: 'مصادقة',
  reject: 'رفض',

  recordWithdrawalDesc: 'سيُخصم المبلغ من رصيد العضو المتاح فورًا.',
  withdrawalDate: 'تاريخ السحب',
  withdrawalNote: 'السبب / ملاحظة',
  withdrawalNotePlaceholder: 'مثال: مصاريف دراسية، ظرف طارئ…',
  withdrawalNoteHelp: 'اختياري — أضف سبب السحب للتوضيح في السجل.',
  withdrawalAvailableBalance: 'الرصيد المتاح: {amount}',
  withdrawalNoBalance: 'لا يوجد أعضاء لديهم رصيد متاح للسحب.',
  recordWithdrawalSubmit: 'تسجيل السحب',
  chooseWithdrawalMemberError: 'اختر العضو الذي قام بالسحب.',
  errWithdrawnOn: 'اختر تاريخ سحب صالحًا.',
  errWithdrawnFuture: 'لا يمكن أن يكون تاريخ السحب في المستقبل.',
  errInsufficientBalance: 'المبلغ يتجاوز رصيد {name} المتاح ({balance}).',
  okWithdrawalRecorded: 'تم تسجيل سحب {amount} لـ {name}.',

  chooseMemberError: 'اختر العضو صاحب المساهمة.',
  amountFormatError: 'أدخل المبلغ بالدينار (أرقامًا صحيحة فقط).',
  memberLabel: 'العضو',
  chooseMemberPlaceholder: 'اختر عضوًا',
  amountLabel: 'المبلغ (دج)',
  paymentDate: 'تاريخ الدفع',
  paymentMethod: 'طريقة الدفع',
  receiptLabelTransfer: 'وصل التحويل (PDF)',
  receiptLabelCash: 'وصل الدفع (PDF)',
  receiptHelpTransfer:
    'مستحسن — أرفق وصل التحويل البنكي بصيغة PDF. يمكنك التسجيل بدونه مع تنبيه بغياب الوصل.',
  receiptHelpCash: 'اختياري — أرفق وصل الدفع بصيغة PDF إن وُجد.',
  receiptMissingWarning:
    'لم يُرفق وصل التحويل — ستُسجَّل المساهمة مع الإشارة إلى أن الوصل مفقود.',
  receiptMissingBadge: 'الوصل مفقود',
  receiptChoose: 'اختيار ملف PDF',
  receiptReplace: 'تغيير الملف',
  receiptRemove: 'إزالة الملف',
  receiptNotPdf: 'الملف يجب أن يكون بصيغة PDF فقط.',
  receiptTooLarge: 'حجم الملف يتجاوز 4 ميغابايت.',
  recordSubmit: 'تسجيل المساهمة',
  recordDesc: 'تُحفظ المساهمات الجديدة قيد الانتظار إلى أن يصادق عليها المسؤول.',

  errName: 'أدخل اسمًا بين حرفين و60 حرفًا.',
  errMonthly: 'يجب أن يكون التعهّد الشهري عددًا صحيحًا من الدينارات.',
  errMemberNotFound: 'العضو غير موجود.',
  okMemberAdded: 'تمت إضافة {name} إلى الصندوق.',
  okMemberUpdated: 'تم تحديث بيانات {name}.',
  okMemberReactivated: 'تمت إعادة تفعيل {name}.',
  okMemberDeactivated: 'تم تعيين {name} كغير نشط. يبقى سجلّه محفوظًا.',
  errInvalidCommitment: 'طلب تعهّد غير صالح.',
  errAmountInvalid: 'أدخل مبلغًا صحيحًا بالدينار (0 أو أكثر).',
  errInactivePledge: '{name} غير نشط ولا يمكنه إعلان تعهّد.',
  okCommitmentSet: 'تم تحديد تعهّد {name} بمبلغ {amount}.',
  errAmountPositive: 'أدخل مبلغًا بالدينار أكبر من صفر.',
  errPaidOn: 'اختر تاريخ دفع صالحًا.',
  errFutureDate: 'لا يمكن أن يكون تاريخ الدفع في المستقبل.',
  errMethod: 'اختر نقدًا أو تحويلًا بنكيًا.',
  errReceiptInvalid: 'ملف الوصل غير صالح — أرفق ملف PDF بحجم أقل من 4 ميغابايت.',
  errReceiptUpload: 'تعذّر رفع وصل الدفع — حاول مرة أخرى.',
  errInactiveContribution: '{name} غير نشط ولا يمكنه تسجيل مساهمات.',
  okContributionRecorded: 'تم تسجيل مساهمة بقيمة {amount} — بانتظار المصادقة.',
  errReviewInvalid: 'طلب مراجعة غير صالح.',
  errNoteTooLong: 'اجعل الملاحظة أقل من 240 حرفًا.',
  defaultRejectNote: 'مرفوضة من قبل المسؤول.',
  errAlreadyReviewed: 'تمت مراجعة هذه المساهمة بالفعل.',
  okContributionApproved: 'تمت المصادقة على مساهمة بقيمة {amount}.',
  okContributionRejected: 'تم رفض مساهمة بقيمة {amount}.',

  metaLogin: 'تسجيل الدخول',
  loginTitle: 'تسجيل الدخول إلى صندوق',
  loginDesc: 'أدخل بيانات حسابك للوصول إلى صندوق العائلة.',
  emailLabel: 'البريد الإلكتروني',
  passwordLabel: 'كلمة المرور',
  signIn: 'تسجيل الدخول',
  signingIn: 'جارٍ تسجيل الدخول…',
  signOut: 'تسجيل الخروج',
  accountMenuAria: 'قائمة حساب {name}',
  myProfile: 'ملفي الشخصي',
  roleAdmin: 'مسؤول',
  roleMember: 'عضو',
  loginNoRegistration:
    'لا يوجد تسجيل ذاتي — يضيف مسؤول الصندوق حسابات الأعضاء.',
  authInvalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  authAccountDisabled: 'هذا الحساب معطّل. تواصل مع مسؤول الصندوق.',
  authTooManyAttempts: 'محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.',
  authSignInFailed: 'تعذّر تسجيل الدخول. حاول مرة أخرى.',
  authSignOutFailed: 'تعذّر تسجيل الخروج. حاول مرة أخرى.',
  errAuthRequired: 'يجب تسجيل الدخول أولاً.',
  errAdminOnly: 'هذا الإجراء متاح لمسؤول الصندوق فقط.',
  errMemberAccountUnlinked: 'حساب العضو غير مرتبط بسجل عضو.',
  errEmail: 'أدخل بريدًا إلكترونيًا صالحًا.',
  errEmailInUse: 'هذا البريد الإلكتروني مستخدم بالفعل.',
  errPassword: 'يجب أن تتكوّن كلمة المرور من 8 إلى 128 حرفًا.',
  errAccountCreate: 'تعذّر إنشاء حساب الدخول للعضو.',
  errAccountUpdate: 'تعذّر تحديث حساب الدخول.',
  errDefaultPasswordMissing:
    'لم يتم ضبط كلمة المرور الافتراضية للأعضاء الجدد. تواصل مع مسؤول النظام.',
  loginCredentials: 'بيانات الدخول',
  loginEmail: 'البريد الإلكتروني للدخول',
  loginEmailHelp: 'يستخدمه العضو لتسجيل الدخول.',
  loginEmailNoAccountHelp:
    'اتركه فارغًا إن لم ترغب بإنشاء حساب دخول الآن.',
  defaultPasswordHelp:
    'تُعيَّن كلمة مرور افتراضية تلقائيًا عند إنشاء حساب الدخول، ويمكن للعضو تغييرها من صفحة ملفه الشخصي.',
  lockedMemberHelp:
    'تُسجَّل المساهمات باسمك فقط وتُرسل إلى المسؤول للمصادقة.',
  profileNoMemberDesc:
    'حسابك غير مرتبط بسجل عضو، لذلك لا يمكن تغيير الصورة الرمزية.',
  profileTitle: 'الملف الشخصي',
  profileDesc: 'أدر صورتك الرمزية وكلمة مرور حسابك.',
  profileRoleLabel: 'نوع الحساب',
  profileJoinedLabel: 'تاريخ الانضمام',
  avatarSectionTitle: 'الصورة الرمزية',
  avatarSectionDesc: 'ولّد صورة رمزية عشوائية جديدة لحسابك.',
  regenerateAvatar: 'توليد صورة جديدة',
  regeneratingAvatar: 'جارٍ التوليد…',
  okAvatarUpdated: 'تم تحديث الصورة الرمزية.',
  errAvatarUpdate: 'تعذّر تحديث الصورة الرمزية.',
  passwordSectionTitle: 'تغيير كلمة المرور',
  passwordSectionDesc:
    'أدخل كلمة المرور الحالية ثم اختر كلمة مرور جديدة. سيتم تسجيل الخروج من الجلسات الأخرى.',
  currentPassword: 'كلمة المرور الحالية',
  newPassword: 'كلمة المرور الجديدة',
  confirmNewPassword: 'تأكيد كلمة المرور الجديدة',
  passwordMinHelp: 'من 8 إلى 128 حرفًا.',
  updatePassword: 'حفظ كلمة المرور',
  updatingPassword: 'جارٍ الحفظ…',
  okPasswordUpdated:
    'تم تحديث كلمة المرور. تم تسجيل الخروج من الجلسات الأخرى.',
  errCurrentPasswordRequired: 'أدخل كلمة المرور الحالية.',
  errCurrentPasswordIncorrect: 'كلمة المرور الحالية غير صحيحة.',
  errPasswordMismatch: 'كلمتا المرور الجديدتان غير متطابقتين.',
  errPasswordSame: 'يجب أن تختلف كلمة المرور الجديدة عن الحالية.',
  errPasswordUpdate: 'تعذّر تحديث كلمة المرور. حاول مرة أخرى.',
  recentMineDesc: 'آخر مساهماتك المسجّلة.',
  commitmentsTableDescMember:
    'نظرة على التزامات الأعضاء وتقدّمهم خلال {month}.',
} as const

export type TranslationKey = keyof typeof ar

const fr: Record<TranslationKey, string> = {
  appName: 'Sandouq',
  appTagline: 'Caisse d’épargne familiale',
  appDescription:
    'Le registre commun de la caisse d’épargne familiale : engagements mensuels, contributions en dinars algériens (DA) et paiements validés.',
  sidebarNote:
    '« Sandouq » est la caisse commune de la famille. Tous les montants sont en dinars algériens (DA).',
  mainNavAria: 'Navigation principale',
  languageLabel: 'Langue',
  metaSiteTitle: 'Sandouq — Caisse d’épargne familiale',
  metaTitleTemplate: '%s · Sandouq',

  navDashboard: 'Tableau de bord',
  navDashboardShort: 'Accueil',
  navMembers: 'Membres',
  navCommitments: 'Engagements',
  navContributions: 'Contributions',
  navWithdrawals: 'Retraits',
  navWithdrawalsShort: 'Retraits',
  navHistory: 'Registre',

  metaDashboard: 'Tableau de bord',
  metaMembers: 'Membres',
  metaCommitments: 'Engagements mensuels',
  metaContributions: 'Contributions',
  metaWithdrawals: 'Retraits',
  metaHistory: 'Registre',
  metaProfile: 'Profil',

  cancel: 'Annuler',
  close: 'Fermer',
  save: 'Enregistrer',
  saved: 'Enregistré',
  optional: '(facultatif)',
  required: '(obligatoire)',

  dashboardTitle: 'La caisse de famille',
  dashboardDesc: 'Ce que nous avons épargné ensemble et l’avancement des engagements du mois.',
  recordContribution: 'Enregistrer une contribution',
  fundOverviewAria: 'Vue d’ensemble de la caisse',
  collectedThisMonth: 'Encaissé ce mois-ci',
  pendingAwaitingApproval: '{amount} en attente de validation.',
  validatedSoFar: '{count} à ce jour.',
  expectedThisMonth: 'Attendu ce mois-ci',
  pledgesThisMonth: '{count} ce mois-ci.',
  fulfillmentRate: 'Taux de réalisation',
  fulfillmentCaption: 'Engagements honorés : {met} sur {total}.',
  fulfillmentProgressAria: 'Part des contributions attendues encaissée ce mois-ci',
  awaitingApproval: 'En attente de validation',
  pendingReviewCount: '{count} en attente de vérification.',
  nothingPending: 'Rien en attente de vérification.',
  detailsAria: 'Détails',

  totalSavings: 'Épargne totale accumulée',
  netBalance: 'Solde net',
  totalWithdrawn: 'Total retiré',
  approved: 'Validées',
  pendingApproval: 'En attente de validation',
  heroBarAria: '{available} disponible, {pending} en attente de validation',
  heroSummary: '{contributions} pour {members}{since}.',
  heroSince: ', depuis {month}',

  commitmentsProgress: 'Avancement des engagements',
  commitmentsProgressDesc: 'Où en est chaque membre de son engagement pour {month}.',
  viewCommitments: 'Voir les engagements',
  noActiveMembersYet: 'Aucun membre actif pour l’instant',
  noActiveMembersYetDesc:
    'Ajoutez les membres de la famille qui participent à la caisse pour suivre les engagements.',
  monthlyProgressAria: '{name} : {percent} % de l’engagement du mois encaissé',
  pendingInline: '+{amount} en attente',
  noMonthlyPledge: 'Aucun engagement mensuel déclaré pour l’instant.',

  recentContributions: 'Dernières contributions',
  recentContributionsDesc: 'Les derniers paiements enregistrés dans le registre.',
  viewHistory: 'Voir le registre',
  noContributionsYet: 'Aucune contribution pour l’instant',
  noContributionsYetDesc:
    'Enregistrez un premier paiement : il apparaîtra ici dès sa validation.',

  memberShares: 'Part de chaque membre dans le solde',
  memberSharesDesc: 'La part de chaque membre dans le solde net actuel ({total}).',
  memberSharesAria: 'Répartition du solde entre les membres',
  viewMembers: 'Voir les membres',
  noBalanceToShare: 'Aucun solde à répartir pour l’instant',
  noBalanceToShareDesc:
    'Dès qu’une contribution est validée, la part de chaque membre apparaîtra ici.',
  memberShareAria: '{name} : {percent} % du solde total',

  contributionsDesc:
    'Enregistrez chaque paiement à sa réception, puis validez-le une fois les espèces reçues ou le virement arrivé.',
  contributionsDescMember:
    'Enregistrez vos contributions à la caisse et suivez leur validation par l’administrateur.',
  approvalOverviewAria: 'Vue d’ensemble des validations',
  pendingForReview: '{count} à vérifier.',
  approvedThisMonth: 'Validé ce mois-ci',
  paymentsInMonth: '{count} en {month}.',
  pendingThisMonth: 'En attente ce mois-ci',
  pendingReviewDesc:
    'Vérification : confirmez la réception du montant, puis validez ou refusez le paiement en indiquant le motif. Les écritures refusées restent visibles dans le registre.',
  nothingToReview: 'Rien à vérifier',
  nothingToReviewDesc: 'Aucune contribution n’est en attente de validation actuellement.',
  recentSixDesc: 'Les six dernières écritures du registre.',
  firstContributionHint: 'Enregistrez un premier paiement pour ouvrir le registre.',

  withdrawalsDesc:
    'Enregistrez les montants retirés de la caisse par les membres. Chaque retrait est immédiatement déduit du solde disponible du membre.',
  recordWithdrawal: 'Enregistrer un retrait',
  withdrawalRecords: 'Historique des retraits',
  withdrawalRecordsDesc: 'Tous les retraits enregistrés, du plus récent au plus ancien.',
  noWithdrawalsYet: 'Aucun retrait pour l’instant',
  noWithdrawalsYetDesc: 'Enregistrez un premier retrait pour le voir apparaître ici.',
  withdrawnThisMonth: 'Retiré ce mois-ci',
  remainingFundBalance: 'Solde restant de la caisse',
  remainingBalanceCaption: 'Après déduction de tous les retraits.',
  withdrawalsOverviewAria: 'Vue d’ensemble des retraits',
  withdrawalsInMonth: '{count} en {month}.',
  withdrawalsCountTotal: '{count} au total.',

  historyDesc:
    'Toutes les contributions et tous les retraits enregistrés dans la caisse, du plus récent au plus ancien. Filtrez par membre, mois, type, moyen de paiement ou statut.',
  allMembers: 'Tous les membres',
  allMonths: 'Tous les mois',
  allMethods: 'Tous les moyens',
  allStatuses: 'Tous les statuts',
  allTypes: 'Tous les types',
  typeContribution: 'Contribution',
  typeWithdrawal: 'Retrait',
  historyRecords: 'Écritures du registre',
  filteredByCurrent: 'selon les filtres actuels',
  inTotal: 'au total',
  historySummary:
    '{entries} {scope} · {approved} validées · {pending} en attente · {withdrawn} retirées',
  noMatchingContributions: 'Aucune écriture correspondante',
  noFilterMatchDesc: 'Rien ne correspond aux filtres actuels. Essayez d’en retirer un.',
  historyEmptyDesc: 'Dès qu’une contribution ou un retrait est enregistré, il apparaîtra ici.',

  filterMember: 'Membre',
  filterMonth: 'Mois',
  filterType: 'Type',
  filterMethod: 'Moyen de paiement',
  filterStatus: 'Statut',
  clearFilters: 'Effacer les filtres',

  membersDesc:
    'Membres actifs : {active} · Total des engagements mensuels : {total}. Les membres qui suspendent leur participation restent dans le registre avec tout leur historique.',
  noMembersYet: 'Aucun membre pour l’instant',
  noMembersYetDesc:
    'Ajoutez les personnes qui participent à la caisse, en commençant par le chef de famille.',
  familyMembersAria: 'Membres de la famille',
  inactive: 'Inactif',
  joinedIn: 'A rejoint en {month}',
  monthlyPledge: 'Engagement mensuel',
  totalContributions: 'Total des contributions',
  addMember: 'Ajouter un membre',

  editMemberTitle: 'Modifier {name}',
  addFamilyMember: 'Ajouter un membre de la famille',
  editMemberDesc: 'Mettez à jour les informations affichées dans le registre de la caisse.',
  addMemberDesc: 'Les membres déclarent un engagement mensuel et enregistrent leurs contributions.',
  fullName: 'Nom complet',
  namePlaceholder: 'Ex. : Karim Benali',
  monthlyPledgeCurrencyOptional: '(DA, facultatif)',
  example10000: 'Ex. : 10000',
  monthlyHelp:
    'Définit l’engagement de ce mois ; il peut être modifié à tout moment depuis la page Engagements.',
  saveChanges: 'Enregistrer les modifications',
  addMemberSubmit: 'Ajouter le membre',

  memberActionsAria: 'Actions pour {name}',
  editInfo: 'Modifier les informations',
  setInactive: 'Marquer comme inactif',
  reactivate: 'Réactiver le membre',

  commitmentsDesc:
    'Chaque membre déclare le montant qu’il compte épargner ce mois-ci. L’engagement reste valable jusqu’à ce que son auteur le modifie.',
  monthSummaryAria: 'Résumé du mois',
  totalExpected: 'Total attendu',
  declaredAndCarried: 'Déclaré : {declared} · Reporté : {carried}',
  collected: 'Encaissé',
  pendingApprovalAmount: '{amount} DA en attente de validation.',
  fulfillmentProgressLabel: 'Part des engagements du mois encaissée',
  commitmentsForMonth: 'Engagements de {month}',
  commitmentsTableDesc:
    'Modifiez le montant mensuel du membre puis enregistrez. Chaque mois conserve son propre relevé : modifier {month} ne change aucun autre mois.',
  noActiveMembers: 'Aucun membre actif',
  noActiveMembersDesc:
    'Ajoutez des membres depuis la page Membres pour commencer à déclarer des engagements.',
  commitmentAria: '{name} : {percent} % de l’engagement encaissé',

  commitmentAmountAria: 'Engagement mensuel en dinars',
  declarePledge: 'Déclarer',
  declaredThisMonth: 'Déclaré pour ce mois.',
  carriedFrom: 'Reporté depuis {sourceMonth}.',
  noPledgeYet: 'Aucun engagement déclaré pour l’instant.',

  viewMonthAria: 'Afficher {month}',
  backToThisMonth: 'Revenir à ce mois',

  colDate: 'Date',
  colMember: 'Membre',
  colType: 'Type',
  colDetails: 'Détails',
  colNote: 'Note',
  colMethod: 'Moyen',
  colStatus: 'Statut',
  colAmount: 'Montant',
  viewReceipt: 'Voir le reçu',
  viewReceiptAria: 'Voir le reçu de {name} daté du {date}',
  unitKb: 'Ko',
  unitMb: 'Mo',

  methodCash: 'Espèces',
  methodTransfer: 'Virement bancaire',

  statusApproved: 'Validée',
  statusRejected: 'Refusée',
  statusPending: 'En attente',
  statusCompleted: 'Effectué',
  commitmentMet: 'Engagement honoré',
  commitmentPendingReview: 'En attente de vérification',
  commitmentPartial: 'Partiel',
  commitmentUnpaid: 'Pas encore payé',
  commitmentMissed: 'Manqué',
  commitmentNone: 'Sans engagement',

  rejectContributionTitle: 'Refuser cette contribution ?',
  rejectContributionDesc:
    'Le paiement de {name} d’un montant de {amount}, daté du {date}, sera refusé. L’écriture reste visible dans le registre.',
  reasonLabel: 'Motif',
  rejectPlaceholder: 'Ex. : doublon — ce paiement a déjà été enregistré.',
  rejectSubmit: 'Refuser la contribution',
  approve: 'Valider',
  reject: 'Refuser',

  recordWithdrawalDesc:
    'Le montant sera immédiatement déduit du solde disponible du membre.',
  withdrawalDate: 'Date du retrait',
  withdrawalNote: 'Motif / note',
  withdrawalNotePlaceholder: 'Ex. : frais de scolarité, imprévu…',
  withdrawalNoteHelp: 'Facultatif — ajoutez le motif du retrait pour le registre.',
  withdrawalAvailableBalance: 'Solde disponible : {amount}',
  withdrawalNoBalance: 'Aucun membre ne dispose d’un solde disponible.',
  recordWithdrawalSubmit: 'Enregistrer le retrait',
  chooseWithdrawalMemberError: 'Choisissez le membre concerné par le retrait.',
  errWithdrawnOn: 'Choisissez une date de retrait valide.',
  errWithdrawnFuture: 'La date du retrait ne peut pas être dans le futur.',
  errInsufficientBalance:
    'Le montant dépasse le solde disponible de {name} ({balance}).',
  okWithdrawalRecorded: 'Retrait de {amount} enregistré pour {name}.',

  chooseMemberError: 'Choisissez le membre concerné par la contribution.',
  amountFormatError: 'Saisissez le montant en dinars (chiffres entiers uniquement).',
  memberLabel: 'Membre',
  chooseMemberPlaceholder: 'Choisir un membre',
  amountLabel: 'Montant (DA)',
  paymentDate: 'Date du paiement',
  paymentMethod: 'Moyen de paiement',
  receiptLabelTransfer: 'Reçu du virement (PDF)',
  receiptLabelCash: 'Reçu de paiement (PDF)',
  receiptHelpTransfer:
    'Recommandé — joignez le reçu du virement bancaire au format PDF. Vous pouvez enregistrer sans reçu, avec un avertissement.',
  receiptHelpCash:
    'Facultatif — joignez le reçu de paiement au format PDF si vous en avez un.',
  receiptMissingWarning:
    'Aucun reçu joint — la contribution sera enregistrée avec la mention « reçu manquant ».',
  receiptMissingBadge: 'Reçu manquant',
  receiptChoose: 'Choisir un fichier PDF',
  receiptReplace: 'Changer le fichier',
  receiptRemove: 'Retirer le fichier',
  receiptNotPdf: 'Le fichier doit être au format PDF uniquement.',
  receiptTooLarge: 'Le fichier dépasse 4 Mo.',
  recordSubmit: 'Enregistrer la contribution',
  recordDesc: 'Les nouvelles contributions restent en attente jusqu’à leur validation.',

  errName: 'Saisissez un nom de 2 à 60 caractères.',
  errMonthly: 'L’engagement mensuel doit être un nombre entier de dinars.',
  errMemberNotFound: 'Membre introuvable.',
  okMemberAdded: '{name} a été ajouté à la caisse.',
  okMemberUpdated: 'Les informations de {name} ont été mises à jour.',
  okMemberReactivated: '{name} a été réactivé.',
  okMemberDeactivated: '{name} a été marqué comme inactif. Son historique est conservé.',
  errInvalidCommitment: 'Demande d’engagement invalide.',
  errAmountInvalid: 'Saisissez un montant entier en dinars (0 ou plus).',
  errInactivePledge: '{name} est inactif et ne peut pas déclarer d’engagement.',
  okCommitmentSet: 'L’engagement de {name} a été fixé à {amount}.',
  errAmountPositive: 'Saisissez un montant en dinars supérieur à zéro.',
  errPaidOn: 'Choisissez une date de paiement valide.',
  errFutureDate: 'La date de paiement ne peut pas être dans le futur.',
  errMethod: 'Choisissez espèces ou virement bancaire.',
  errReceiptInvalid: 'Reçu invalide — joignez un fichier PDF de moins de 4 Mo.',
  errReceiptUpload: 'Échec de l’envoi du reçu — réessayez.',
  errInactiveContribution: '{name} est inactif et ne peut pas enregistrer de contributions.',
  okContributionRecorded: 'Contribution de {amount} enregistrée — en attente de validation.',
  errReviewInvalid: 'Demande de vérification invalide.',
  errNoteTooLong: 'Le motif doit contenir moins de 240 caractères.',
  defaultRejectNote: 'Refusée par l’administrateur.',
  errAlreadyReviewed: 'Cette contribution a déjà été vérifiée.',
  okContributionApproved: 'Contribution de {amount} validée.',
  okContributionRejected: 'Contribution de {amount} refusée.',

  metaLogin: 'Connexion',
  loginTitle: 'Connexion à Sandouq',
  loginDesc:
    'Saisissez les identifiants de votre compte pour accéder à la caisse familiale.',
  emailLabel: 'Adresse e-mail',
  passwordLabel: 'Mot de passe',
  signIn: 'Se connecter',
  signingIn: 'Connexion…',
  signOut: 'Déconnexion',
  accountMenuAria: 'Menu du compte de {name}',
  myProfile: 'Mon profil',
  roleAdmin: 'Administrateur',
  roleMember: 'Membre',
  loginNoRegistration:
    'Pas d’inscription libre — l’administrateur crée les comptes des membres.',
  authInvalidCredentials: 'Adresse e-mail ou mot de passe incorrect.',
  authAccountDisabled:
    'Ce compte est désactivé. Contactez l’administrateur de la caisse.',
  authTooManyAttempts:
    'Trop de tentatives. Patientez un instant puis réessayez.',
  authSignInFailed: 'Échec de la connexion. Réessayez.',
  authSignOutFailed: 'Échec de la déconnexion. Réessayez.',
  errAuthRequired: 'Vous devez d’abord vous connecter.',
  errAdminOnly: 'Cette action est réservée à l’administrateur de la caisse.',
  errMemberAccountUnlinked:
    'Le compte membre n’est associé à aucune fiche membre.',
  errEmail: 'Saisissez une adresse e-mail valide.',
  errEmailInUse: 'Cette adresse e-mail est déjà utilisée.',
  errPassword: 'Le mot de passe doit contenir entre 8 et 128 caractères.',
  errAccountCreate:
    'Impossible de créer le compte de connexion du membre.',
  errAccountUpdate:
    'Impossible de mettre à jour le compte de connexion.',
  errDefaultPasswordMissing:
    'Le mot de passe par défaut des nouveaux membres n’est pas configuré. Contactez l’administrateur système.',
  loginCredentials: 'Identifiants de connexion',
  loginEmail: 'E-mail de connexion',
  loginEmailHelp: 'Sert au membre pour se connecter.',
  loginEmailNoAccountHelp:
    'Laissez vide pour ne pas créer de compte de connexion maintenant.',
  defaultPasswordHelp:
    'Un mot de passe par défaut est attribué automatiquement à la création du compte de connexion ; le membre peut le modifier depuis sa page de profil.',
  lockedMemberHelp:
    'Les contributions sont enregistrées à votre nom et envoyées à l’administrateur pour validation.',
  profileNoMemberDesc:
    'Votre compte n’est associé à aucune fiche membre ; l’avatar ne peut pas être modifié.',
  profileTitle: 'Mon profil',
  profileDesc: 'Gérez votre avatar et le mot de passe de votre compte.',
  profileRoleLabel: 'Rôle',
  profileJoinedLabel: 'Membre depuis',
  avatarSectionTitle: 'Avatar',
  avatarSectionDesc: 'Générez un nouvel avatar aléatoire pour votre compte.',
  regenerateAvatar: 'Générer un nouvel avatar',
  regeneratingAvatar: 'Génération…',
  okAvatarUpdated: 'Votre avatar a été mis à jour.',
  errAvatarUpdate: 'Impossible de mettre à jour l’avatar.',
  passwordSectionTitle: 'Changer le mot de passe',
  passwordSectionDesc:
    'Saisissez votre mot de passe actuel puis choisissez-en un nouveau. Les autres sessions seront déconnectées.',
  currentPassword: 'Mot de passe actuel',
  newPassword: 'Nouveau mot de passe',
  confirmNewPassword: 'Confirmer le nouveau mot de passe',
  passwordMinHelp: 'De 8 à 128 caractères.',
  updatePassword: 'Enregistrer le mot de passe',
  updatingPassword: 'Enregistrement…',
  okPasswordUpdated:
    'Mot de passe mis à jour. Les autres sessions ont été déconnectées.',
  errCurrentPasswordRequired: 'Saisissez votre mot de passe actuel.',
  errCurrentPasswordIncorrect: 'Le mot de passe actuel est incorrect.',
  errPasswordMismatch:
    'Les deux nouveaux mots de passe ne correspondent pas.',
  errPasswordSame:
    'Le nouveau mot de passe doit être différent de l’actuel.',
  errPasswordUpdate:
    'Impossible de mettre à jour le mot de passe. Réessayez.',
  recentMineDesc: 'Vos dernières contributions enregistrées.',
  commitmentsTableDescMember:
    'Vue d’ensemble des engagements des membres et de leur avancement pour {month}.',
}

export const dictionaries: Record<Locale, Record<TranslationKey, string>> = {
  ar,
  fr,
}

export type CountKind =
  | 'contribution'
  | 'validatedContribution'
  | 'payment'
  | 'validatedPayment'
  | 'withdrawal'
  | 'ledgerEntry'
  | 'member'
  | 'activeMember'
  | 'familyMember'
  | 'pledge'

type CountForms = {
  one: string
  two: string
  few: string
  many: string
}

const arCountForms: Record<CountKind, CountForms> = {
  contribution: {
    one: 'مساهمة واحدة',
    two: 'مساهمتان',
    few: 'مساهمات',
    many: 'مساهمة',
  },
  validatedContribution: {
    one: 'مساهمة مؤكدة واحدة',
    two: 'مساهمتان مؤكدتان',
    few: 'مساهمات مؤكدة',
    many: 'مساهمة مؤكدة',
  },
  payment: { one: 'دفعة واحدة', two: 'دفعتان', few: 'دفعات', many: 'دفعة' },
  validatedPayment: {
    one: 'دفعة مؤكدة واحدة',
    two: 'دفعتان مؤكدتان',
    few: 'دفعات مؤكدة',
    many: 'دفعة مؤكدة',
  },
  withdrawal: {
    one: 'عملية سحب واحدة',
    two: 'عمليتا سحب',
    few: 'عمليات سحب',
    many: 'عملية سحب',
  },
  ledgerEntry: {
    one: 'حركة واحدة',
    two: 'حركتان',
    few: 'حركات',
    many: 'حركة',
  },
  member: { one: 'عضو واحد', two: 'عضوان', few: 'أعضاء', many: 'عضوًا' },
  activeMember: {
    one: 'عضو نشط واحد',
    two: 'عضوان نشطان',
    few: 'أعضاء نشطون',
    many: 'عضوًا نشطًا',
  },
  familyMember: {
    one: 'فرد واحد من العائلة',
    two: 'فردان من العائلة',
    few: 'أفراد من العائلة',
    many: 'فردًا من العائلة',
  },
  pledge: { one: 'تعهّد واحد', two: 'تعهّدان', few: 'تعهّدات', many: 'تعهّدًا' },
}

const frCountForms: Record<CountKind, Pick<CountForms, 'one' | 'many'>> = {
  contribution: { one: 'contribution', many: 'contributions' },
  validatedContribution: { one: 'contribution validée', many: 'contributions validées' },
  payment: { one: 'paiement', many: 'paiements' },
  validatedPayment: { one: 'paiement validé', many: 'paiements validés' },
  withdrawal: { one: 'retrait', many: 'retraits' },
  ledgerEntry: { one: 'écriture', many: 'écritures' },
  member: { one: 'membre', many: 'membres' },
  activeMember: { one: 'membre actif', many: 'membres actifs' },
  familyMember: { one: 'membre de la famille', many: 'membres de la famille' },
  pledge: { one: 'engagement', many: 'engagements' },
}

export function countLabel(locale: Locale, count: number, kind: CountKind) {
  if (locale === 'fr') {
    const forms = frCountForms[kind]
    return `${count} ${count <= 1 ? forms.one : forms.many}`
  }

  const forms = arCountForms[kind]
  if (count === 1) return forms.one
  if (count === 2) return forms.two
  if (count >= 3 && count <= 10) return `${count} ${forms.few}`
  return `${count} ${forms.many}`
}
