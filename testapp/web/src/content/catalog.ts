// Typed compatibility adapter. Fixed copy is owned by locales/fa.json; no mutable global locale.
import { translateFrom, type Locale } from './translate';
import fa from './locales/fa.json';
import en from './locales/en.json';
const translate = (
  locale: Locale,
  key: string,
  values: Readonly<Record<string, string | number>> = {},
) => translateFrom(locale, key, values, locale === 'fa' ? fa : en, fa);
function createCopy(locale: Locale) {
  const apiErrorCopy = {
    pendingAttachment: translate(locale, 'catalog.apiErrors.pendingAttachment'),
    methodNotAllowed: translate(locale, 'catalog.apiErrors.methodNotAllowed'),
    requestTimeout: translate(locale, 'catalog.apiErrors.requestTimeout'),
    rangeInvalid: translate(locale, 'catalog.apiErrors.rangeInvalid'),
    fileStorageFailed: translate(locale, 'catalog.apiErrors.fileStorageFailed'),
    submissionDeadline: translate(locale, 'catalog.apiErrors.submissionDeadline'),
    submissionAttempts: translate(locale, 'catalog.apiErrors.submissionAttempts'),
    submissionNotDraft: translate(locale, 'catalog.apiErrors.submissionNotDraft'),
    submissionEmpty: translate(locale, 'catalog.apiErrors.submissionEmpty'),
    submissionAnswer: translate(locale, 'catalog.apiErrors.submissionAnswer'),
    submissionFileNotReady: translate(locale, 'catalog.apiErrors.submissionFileNotReady'),
    submissionFileNotAllowed: translate(locale, 'catalog.apiErrors.submissionFileNotAllowed'),
    submissionNotAllowed: translate(locale, 'catalog.apiErrors.submissionNotAllowed'),
    versionConflict: translate(locale, 'catalog.apiErrors.versionConflict'),
    examDeadline: translate(locale, 'catalog.apiErrors.examDeadline'),
    examWeightTotal: translate(locale, 'catalog.apiErrors.examWeightTotal'),
    examAwardInvalid: translate(locale, 'catalog.apiErrors.examAwardInvalid'),
    examVersionLocked: translate(locale, 'catalog.apiErrors.examVersionLocked'),
    examWindow: translate(locale, 'catalog.apiErrors.examWindow'),
    examNotAvailable: translate(locale, 'catalog.apiErrors.examNotAvailable'),
    examAttempts: translate(locale, 'catalog.apiErrors.examAttempts'),
    examNotWritable: translate(locale, 'catalog.apiErrors.examNotWritable'),
    examOtherSession: translate(locale, 'catalog.apiErrors.examOtherSession'),
    examLease: translate(locale, 'catalog.apiErrors.examLease'),
    workspaceNotAllowed: translate(locale, 'catalog.apiErrors.workspaceNotAllowed'),
    workspaceNotFound: translate(locale, 'catalog.apiErrors.workspaceNotFound'),
    roleNotActive: translate(locale, 'catalog.apiErrors.roleNotActive'),
    reviewAfterLogin: translate(locale, 'catalog.apiErrors.reviewAfterLogin'),
    otpInvalid: translate(locale, 'catalog.apiErrors.otpInvalid'),
    otpExpired: translate(locale, 'catalog.apiErrors.otpExpired'),
    otpUsed: translate(locale, 'catalog.apiErrors.otpUsed'),
    otpAttempts: translate(locale, 'catalog.apiErrors.otpAttempts'),
    phoneInvalid: translate(locale, 'catalog.apiErrors.phoneInvalid'),
    smsBlocked: translate(locale, 'catalog.apiErrors.smsBlocked'),
    aiFeatureDisabled: translate(locale, 'catalog.apiErrors.aiFeatureDisabled'),
    aiRateLimited: translate(locale, 'catalog.apiErrors.aiRateLimited'),
    realtimeResync: translate(locale, 'catalog.apiErrors.realtimeResync'),
    realtimeUnavailable: translate(locale, 'catalog.apiErrors.realtimeUnavailable'),
    reportNotReady: translate(locale, 'catalog.apiErrors.reportNotReady'),
    usernameExists: translate(locale, 'catalog.apiErrors.usernameExists'),
    invalidPhone: translate(locale, 'catalog.apiErrors.invalidPhone'),
    invalidUsername: translate(locale, 'catalog.apiErrors.invalidUsername'),
    invalidCode: translate(locale, 'catalog.apiErrors.invalidCode'),
    invalidTitle: translate(locale, 'catalog.apiErrors.invalidTitle'),
    invalidAnswer: translate(locale, 'catalog.apiErrors.invalidAnswer'),
    invalidFile: translate(locale, 'catalog.apiErrors.invalidFile'),
    invalidDeadline: translate(locale, 'catalog.apiErrors.invalidDeadline'),
    invalidField: translate(locale, 'catalog.apiErrors.invalidField'),
    refreshStatus: translate(locale, 'catalog.apiErrors.refreshStatus'),
    refreshAssignmentHint: translate(locale, 'catalog.apiErrors.refreshAssignmentHint'),
    waitForMedia: translate(locale, 'catalog.apiErrors.waitForMedia'),
    mediaRejected: translate(locale, 'catalog.apiErrors.mediaRejected'),
    keepDraft: translate(locale, 'catalog.apiErrors.keepDraft'),
  };
  const schoolDashboard = {
    timeline: translate(locale, 'catalog.school.dashboard.timeline'),
    selectDay: translate(locale, 'catalog.school.dashboard.selectDay'),
    emptyDay: translate(locale, 'catalog.school.dashboard.emptyDay'),
    chooseAnotherDay: translate(locale, 'catalog.school.dashboard.chooseAnotherDay'),
    online: translate(locale, 'catalog.school.dashboard.online'),
    validContext: translate(locale, 'catalog.school.dashboard.validContext'),
    greeting: (name: string) =>
      translate(locale, 'catalog.school.dashboard.greeting', { name: String(name) }),
    greetingHint: translate(locale, 'catalog.school.dashboard.greetingHint'),
    teachingTitle: translate(locale, 'catalog.school.dashboard.teachingTitle'),
    teachingHint: translate(locale, 'catalog.school.dashboard.teachingHint'),
    parentTitle: translate(locale, 'catalog.school.dashboard.parentTitle'),
    parentHeader: translate(locale, 'catalog.school.dashboard.parentHeader'),
    parentHint: translate(locale, 'catalog.school.dashboard.parentHint'),
    studentTimeline: translate(locale, 'catalog.school.dashboard.studentTimeline'),
    teacherTimeline: translate(locale, 'catalog.school.dashboard.teacherTimeline'),
    managerTimeline: translate(locale, 'catalog.school.dashboard.managerTimeline'),
    childTimeline: (name: string) =>
      translate(locale, 'catalog.school.dashboard.childTimeline', { name: String(name) }),
    remainingTasks: translate(locale, 'catalog.school.dashboard.remainingTasks'),
    nextTime: (time: string) =>
      translate(locale, 'catalog.school.dashboard.nextTime', { time: String(time) }),
    grades: translate(locale, 'catalog.school.dashboard.grades'),
    questions: translate(locale, 'catalog.school.dashboard.questions'),
    results: translate(locale, 'catalog.school.dashboard.results'),
    search: translate(locale, 'catalog.school.dashboard.search'),
    ratio: (value: string, total: string) =>
      translate(locale, 'catalog.school.dashboard.ratio', {
        value: String(value),
        total: String(total),
      }),
  };
  const v6Ui = {
    assistantIntro: translate(locale, 'catalog.account.workspace.assistantIntro'),
    assistantContext: translate(locale, 'catalog.account.workspace.assistantContext'),
    assistantMode: translate(locale, 'catalog.account.workspace.assistantMode'),
    assistantSource: translate(locale, 'catalog.account.workspace.assistantSource'),
    assistantSelectContext: translate(locale, 'catalog.account.workspace.assistantSelectContext'),
    assistantReview: translate(locale, 'catalog.account.workspace.assistantReview'),
    assistantReviewHint: translate(locale, 'catalog.account.workspace.assistantReviewHint'),
    assistantPlan: translate(locale, 'catalog.account.workspace.assistantPlan'),
    assistantPlanHint: translate(locale, 'catalog.account.workspace.assistantPlanHint'),
    assistantResources: translate(locale, 'catalog.account.workspace.assistantResources'),
    assistantResourcesHint: translate(locale, 'catalog.account.workspace.assistantResourcesHint'),
    assistantPersonal: translate(locale, 'catalog.account.workspace.assistantPersonal'),
    assistantChat: translate(locale, 'catalog.account.workspace.assistantChat'),
    assistantSchoolContext: translate(locale, 'catalog.account.workspace.assistantSchoolContext'),
    assistantContextChanged: translate(locale, 'catalog.account.workspace.assistantContextChanged'),
    assistantUseCurrent: translate(locale, 'catalog.account.workspace.assistantUseCurrent'),
    sourceUnavailable: translate(locale, 'catalog.account.workspace.sourceUnavailable'),
    schoolProgram: translate(locale, 'catalog.account.workspace.schoolProgram'),
    schoolTeaching: translate(locale, 'catalog.account.workspace.schoolTeaching'),
    schoolManagement: translate(locale, 'catalog.account.workspace.schoolManagement'),
    schoolNextSession: translate(locale, 'catalog.account.workspace.schoolNextSession'),
    schoolSoonSession: translate(locale, 'catalog.account.workspace.schoolSoonSession'),
    schoolForToday: translate(locale, 'catalog.account.workspace.schoolForToday'),
    schoolUpcoming: translate(locale, 'catalog.account.workspace.schoolUpcoming'),
    schoolFollowUp: translate(locale, 'catalog.account.workspace.schoolFollowUp'),
    schoolWork: translate(locale, 'catalog.account.workspace.schoolWork'),
    schoolEducation: translate(locale, 'catalog.account.workspace.schoolEducation'),
    schoolOrganization: translate(locale, 'catalog.account.workspace.schoolOrganization'),
    schoolStructure: translate(locale, 'catalog.account.workspace.schoolStructure'),
    schoolMembers: translate(locale, 'catalog.account.workspace.schoolMembers'),
    schoolRelations: translate(locale, 'catalog.account.workspace.schoolRelations'),
    schoolOfficial: translate(locale, 'catalog.account.workspace.schoolOfficial'),
    schoolReports: translate(locale, 'catalog.account.workspace.schoolReports'),
    schoolSettings: translate(locale, 'catalog.account.workspace.schoolSettings'),
    schoolTodaySessions: translate(locale, 'catalog.account.workspace.schoolTodaySessions'),
    schoolPending: translate(locale, 'catalog.account.workspace.schoolPending'),
    schoolTomorrow: translate(locale, 'catalog.account.workspace.schoolTomorrow'),
    schoolTime: translate(locale, 'catalog.account.workspace.schoolTime'),
    schoolNewAssignment: translate(locale, 'catalog.account.workspace.schoolNewAssignment'),
    schoolNewExam: translate(locale, 'catalog.account.workspace.schoolNewExam'),
    childToday: translate(locale, 'catalog.account.workspace.childToday'),
    childSession: translate(locale, 'catalog.account.workspace.childSession'),
    childEducation: translate(locale, 'catalog.account.workspace.childEducation'),
    childConnection: translate(locale, 'catalog.account.workspace.childConnection'),
    childPrivacy: translate(locale, 'catalog.account.workspace.childPrivacy'),
    planServices: translate(locale, 'catalog.account.workspace.planServices'),
    yourSubscription: translate(locale, 'catalog.account.workspace.yourSubscription'),
    planBeneficiary: translate(locale, 'catalog.account.workspace.planBeneficiary'),
    planValidity: translate(locale, 'catalog.account.workspace.planValidity'),
    availablePlans: translate(locale, 'catalog.account.workspace.availablePlans'),
    availablePlansHint: translate(locale, 'catalog.account.workspace.availablePlansHint'),
    plansTitle: translate(locale, 'catalog.account.workspace.plansTitle'),
    plansLead: translate(locale, 'catalog.account.workspace.plansLead'),
    planCatalogHint: translate(locale, 'catalog.account.workspace.planCatalogHint'),
    reviewPlan: translate(locale, 'catalog.account.workspace.reviewPlan'),
    planPrice: translate(locale, 'catalog.account.workspace.planPrice'),
    allPlans: translate(locale, 'catalog.account.workspace.allPlans'),
    myPayments: translate(locale, 'catalog.account.workspace.myPayments'),
    myPaymentsHint: translate(locale, 'catalog.account.workspace.myPaymentsHint'),
    restorePurchase: translate(locale, 'catalog.account.workspace.restorePurchase'),
    restoreUnavailable: translate(locale, 'catalog.account.workspace.restoreUnavailable'),
    familyPrivacy: translate(locale, 'catalog.account.workspace.familyPrivacy'),
    authorizedLibrary: translate(locale, 'catalog.account.workspace.authorizedLibrary'),
    authorizedLibraryHint: translate(locale, 'catalog.account.workspace.authorizedLibraryHint'),
    assistantSubtitle: translate(locale, 'catalog.account.workspace.assistantSubtitle'),
    noSelectedSource: translate(locale, 'catalog.account.workspace.noSelectedSource'),
    authWelcomeTitle: translate(locale, 'catalog.account.workspace.authWelcomeTitle'),
    authWelcomeLead: translate(locale, 'catalog.account.workspace.authWelcomeLead'),
    authWelcomeIntro: translate(locale, 'catalog.account.workspace.authWelcomeIntro'),
    authMessenger: translate(locale, 'catalog.account.workspace.authMessenger'),
    authStart: translate(locale, 'catalog.account.workspace.authStart'),
    authTerms: translate(locale, 'catalog.account.workspace.authTerms'),
    authTermsHint: translate(locale, 'catalog.account.workspace.authTermsHint'),
    authPhoneTitle: translate(locale, 'catalog.account.workspace.authPhoneTitle'),
    authPhoneLead: translate(locale, 'catalog.account.workspace.authPhoneLead'),
    authPhoneIntro: translate(locale, 'catalog.account.workspace.authPhoneIntro'),
    authCountry: translate(locale, 'catalog.account.workspace.authCountry'),
    authIran: translate(locale, 'catalog.account.workspace.authIran'),
    authOtherCountry: translate(locale, 'catalog.account.workspace.authOtherCountry'),
    authPrivacy: translate(locale, 'catalog.account.workspace.authPrivacy'),
    authCodeLead: translate(locale, 'catalog.account.workspace.authCodeLead'),
    authPhoneExample: translate(locale, 'catalog.account.workspace.authPhoneExample'),
    themeHints: {
      light: translate(locale, 'catalog.account.workspace.themeHints.light'),
      dark: translate(locale, 'catalog.account.workspace.themeHints.dark'),
      system: translate(locale, 'catalog.account.workspace.themeHints.system'),
    },
    textSize: translate(locale, 'catalog.account.workspace.textSize'),
    textStandard: translate(locale, 'catalog.account.workspace.textStandard'),
    textComfortable: translate(locale, 'catalog.account.workspace.textComfortable'),
    textVeryLarge: translate(locale, 'catalog.account.workspace.textVeryLarge'),
    preferenceKeepsDraft: translate(locale, 'catalog.account.workspace.preferenceKeepsDraft'),
    settingsAppearance: translate(locale, 'catalog.account.workspace.settingsAppearance'),
    settingsAppearanceHint: translate(locale, 'catalog.account.workspace.settingsAppearanceHint'),
    settingsPrivacy: translate(locale, 'catalog.account.workspace.settingsPrivacy'),
    settingsPrivacyHint: translate(locale, 'catalog.account.workspace.settingsPrivacyHint'),
    settingsDevices: translate(locale, 'catalog.account.workspace.settingsDevices'),
    installApp: translate(locale, 'catalog.account.workspace.installApp'),
    changePhoto: translate(locale, 'catalog.account.workspace.changePhoto'),
    officialIdentity: translate(locale, 'catalog.account.workspace.officialIdentity'),
    officialSource: translate(locale, 'catalog.account.workspace.officialSource'),
    officialDomain: translate(locale, 'catalog.account.workspace.officialDomain'),
    schoolClass: translate(locale, 'catalog.account.workspace.schoolClass'),
    officialMembership: translate(locale, 'catalog.account.workspace.officialMembership'),
    viewOfficialSource: translate(locale, 'catalog.account.workspace.viewOfficialSource'),
    newConversation: translate(locale, 'catalog.account.workspace.newConversation'),
    voiceTitle: translate(locale, 'catalog.account.workspace.voiceTitle'),
    voiceRecord: translate(locale, 'catalog.account.workspace.voiceRecord'),
    voiceStart: translate(locale, 'catalog.account.workspace.voiceStart'),
    voiceStop: translate(locale, 'catalog.account.workspace.voiceStop'),
    voiceDelete: translate(locale, 'catalog.account.workspace.voiceDelete'),
    voiceUse: translate(locale, 'catalog.account.workspace.voiceUse'),
    voiceRecording: translate(locale, 'catalog.account.workspace.voiceRecording'),
    voicePermission: translate(locale, 'catalog.account.workspace.voicePermission'),
    voiceDenied: translate(locale, 'catalog.account.workspace.voiceDenied'),
    voiceUnavailable: translate(locale, 'catalog.account.workspace.voiceUnavailable'),
    voiceEmpty: translate(locale, 'catalog.account.workspace.voiceEmpty'),
    mainSearch: translate(locale, 'catalog.account.workspace.mainSearch'),
    publicSearch: translate(locale, 'catalog.account.workspace.publicSearch'),
    searchPeople: translate(locale, 'catalog.account.workspace.searchPeople'),
    searchMessages: translate(locale, 'catalog.account.workspace.searchMessages'),
    searchFiles: translate(locale, 'catalog.account.workspace.searchFiles'),
    searchFilesHint: translate(locale, 'catalog.account.workspace.searchFilesHint'),
    personalMessenger: translate(locale, 'catalog.account.workspace.personalMessenger'),
    personalFilter: translate(locale, 'catalog.account.workspace.personalFilter'),
    officialFilter: translate(locale, 'catalog.account.workspace.officialFilter'),
    moreFiltered: translate(locale, 'catalog.account.workspace.moreFiltered'),
    contactBook: translate(locale, 'catalog.account.workspace.contactBook'),
    contactSearch: translate(locale, 'catalog.account.workspace.contactSearch'),
    searchPrivacy: translate(locale, 'catalog.account.workspace.searchPrivacy'),
    addContactByPhone: translate(locale, 'catalog.account.workspace.addContactByPhone'),
    people: translate(locale, 'catalog.account.workspace.people'),
    contactInformation: translate(locale, 'catalog.account.workspace.contactInformation'),
    publicName: translate(locale, 'catalog.account.workspace.publicName'),
    publicPhone: translate(locale, 'catalog.account.workspace.publicPhone'),
    phonePrivate: translate(locale, 'catalog.account.workspace.phonePrivate'),
    registeredContact: translate(locale, 'catalog.account.workspace.registeredContact'),
    syncContacts: translate(locale, 'catalog.account.workspace.syncContacts'),
    syncHint: translate(locale, 'catalog.account.workspace.syncHint'),
    syncUnavailable: translate(locale, 'catalog.account.workspace.syncUnavailable'),
    showContact: (name: string) =>
      translate(locale, 'catalog.account.workspace.showContact', { name: String(name) }),
    savedContactNameHint: translate(locale, 'catalog.account.workspace.savedContactNameHint'),
    startConversation: translate(locale, 'catalog.account.workspace.startConversation'),
    startPersonalConversation: translate(
      locale,
      'catalog.account.workspace.startPersonalConversation',
    ),
    contactsHint: translate(locale, 'catalog.account.workspace.contactsHint'),
    workshopManagement: translate(locale, 'catalog.account.workspace.workshopManagement'),
    independentClass: translate(locale, 'catalog.account.workspace.independentClass'),
    independentTag: translate(locale, 'catalog.account.workspace.independentTag'),
    localRole: translate(locale, 'catalog.account.workspace.localRole'),
    managerMember: translate(locale, 'catalog.account.workspace.managerMember'),
    classMember: translate(locale, 'catalog.account.workspace.classMember'),
    myClassView: translate(locale, 'catalog.account.workspace.myClassView'),
    localClassViewHint: translate(locale, 'catalog.account.workspace.localClassViewHint'),
    managementView: translate(locale, 'catalog.account.workspace.managementView'),
    membershipView: translate(locale, 'catalog.account.workspace.membershipView'),
    teachingView: translate(locale, 'catalog.account.workspace.teachingView'),
    independentTeachingOff: translate(locale, 'catalog.account.workspace.independentTeachingOff'),
    enterClassView: translate(locale, 'catalog.account.workspace.enterClassView'),
    teacherLabel: translate(locale, 'catalog.account.workspace.teacherLabel'),
    optionalTeacher: translate(locale, 'catalog.account.workspace.optionalTeacher'),
    manageClassView: translate(locale, 'catalog.account.workspace.manageClassView'),
    officialGroup: translate(locale, 'catalog.account.workspace.officialGroup'),
    officialChannel: translate(locale, 'catalog.account.workspace.officialChannel'),
    officialGroupHint: translate(locale, 'catalog.account.workspace.officialGroupHint'),
    officialChannelHint: translate(locale, 'catalog.account.workspace.officialChannelHint'),
    enterGroup: translate(locale, 'catalog.account.workspace.enterGroup'),
    enterChannel: translate(locale, 'catalog.account.workspace.enterChannel'),
    profile: translate(locale, 'catalog.account.workspace.profile'),
    profileHint: translate(locale, 'catalog.account.workspace.profileHint'),
    myDetails: translate(locale, 'catalog.account.workspace.myDetails'),
    phone: translate(locale, 'catalog.account.workspace.phone'),
    username: translate(locale, 'catalog.account.workspace.username'),
    schoolContext: translate(locale, 'catalog.account.workspace.schoolContext'),
    chooseSchool: translate(locale, 'catalog.account.workspace.chooseSchool'),
    schoolPicker: translate(locale, 'catalog.account.workspace.schoolPicker'),
    schoolOnly: translate(locale, 'catalog.account.workspace.schoolOnly'),
    noSchool: translate(locale, 'catalog.account.workspace.noSchool'),
    verifiedMembership: translate(locale, 'catalog.account.workspace.verifiedMembership'),
    enterRole: translate(locale, 'catalog.account.workspace.enterRole'),
    roleScope: translate(locale, 'catalog.account.workspace.roleScope'),
    myAccess: translate(locale, 'catalog.account.workspace.myAccess'),
    accessHint: translate(locale, 'catalog.account.workspace.accessHint'),
    noAccess: translate(locale, 'catalog.account.workspace.noAccess'),
    personalIdentity: translate(locale, 'catalog.account.workspace.personalIdentity'),
    active: translate(locale, 'catalog.account.workspace.active'),
    unavailable: translate(locale, 'catalog.account.workspace.unavailable'),
    plansPayments: translate(locale, 'catalog.account.workspace.plansPayments'),
    plansHint: translate(locale, 'catalog.account.workspace.plansHint'),
    personalSpace: translate(locale, 'catalog.account.workspace.personalSpace'),
    addContact: translate(locale, 'catalog.account.workspace.addContact'),
    contactLead: translate(locale, 'catalog.account.workspace.contactLead'),
    contactHint: translate(locale, 'catalog.account.workspace.contactHint'),
    contactName: translate(locale, 'catalog.account.workspace.contactName'),
    country: translate(locale, 'catalog.account.workspace.country'),
    contactPhone: translate(locale, 'catalog.account.workspace.contactPhone'),
    saveContact: translate(locale, 'catalog.account.workspace.saveContact'),
    contactPrivacy: translate(locale, 'catalog.account.workspace.contactPrivacy'),
    contactCloud: translate(locale, 'catalog.account.workspace.contactCloud'),
    invalidPhone: translate(locale, 'catalog.account.workspace.invalidPhone'),
    contactNotFound: translate(locale, 'catalog.account.workspace.contactNotFound'),
    contactExample: translate(locale, 'catalog.account.workspace.contactExample'),
    roleUnchanged: translate(locale, 'catalog.account.workspace.roleUnchanged'),
  };
  const dateInputDateTime = (date: string, time: string) =>
    translate(locale, 'catalog.controls.dateInputDateTime', {
      date: String(date),
      time: String(time),
    });
  const dateInputPickerHint = translate(locale, 'catalog.controls.dateInputPickerHint');
  const fileTypeList = (labels: string[]) =>
    labels.join(translate(locale, 'catalog.controls.fileTypeList'));
  const v5SchoolForms = {
    newPeriod: translate(locale, 'catalog.school.forms.newPeriod'),
    reviewPeriod: translate(locale, 'catalog.school.forms.reviewPeriod'),
    periodTitle: translate(locale, 'catalog.school.forms.periodTitle'),
    startDate: translate(locale, 'catalog.school.forms.startDate'),
    endDate: translate(locale, 'catalog.school.forms.endDate'),
    sessionTitle: translate(locale, 'catalog.school.forms.sessionTitle'),
    start: translate(locale, 'catalog.school.forms.start'),
    end: translate(locale, 'catalog.school.forms.end'),
  };
  const v5Assignments = {
    statement: translate(locale, 'catalog.school.assignments.statement'),
    rules: translate(locale, 'catalog.school.assignments.rules'),
    title: translate(locale, 'catalog.school.assignments.title'),
    description: translate(locale, 'catalog.school.assignments.description'),
    addFile: translate(locale, 'catalog.school.assignments.addFile'),
    fileInput: translate(locale, 'catalog.school.assignments.fileInput'),
    fileHint: translate(locale, 'catalog.school.assignments.fileHint'),
    files: translate(locale, 'catalog.school.assignments.files'),
    next: translate(locale, 'catalog.school.assignments.next'),
    review: translate(locale, 'catalog.school.assignments.review'),
    due: translate(locale, 'catalog.school.assignments.due'),
    attempts: translate(locale, 'catalog.school.assignments.attempts'),
    score: translate(locale, 'catalog.school.assignments.score'),
    late: translate(locale, 'catalog.school.assignments.late'),
    lateHint: translate(locale, 'catalog.school.assignments.lateHint'),
    ready: translate(locale, 'catalog.school.assignments.ready'),
    invalidAttempts: translate(locale, 'catalog.school.assignments.invalidAttempts'),
    invalidScore: translate(locale, 'catalog.school.assignments.invalidScore'),
  };
  const v5Exams = {
    statement: translate(locale, 'catalog.school.exams.statement'),
    rules: translate(locale, 'catalog.school.exams.rules'),
    title: translate(locale, 'catalog.school.exams.title'),
    description: translate(locale, 'catalog.school.exams.description'),
    start: translate(locale, 'catalog.school.exams.start'),
    end: translate(locale, 'catalog.school.exams.end'),
    next: translate(locale, 'catalog.school.exams.next'),
    create: translate(locale, 'catalog.school.exams.create'),
    duration: translate(locale, 'catalog.school.exams.duration'),
    minute: translate(locale, 'catalog.school.exams.minute'),
    attempts: translate(locale, 'catalog.school.exams.attempts'),
    score: translate(locale, 'catalog.school.exams.score'),
    order: translate(locale, 'catalog.school.exams.order'),
    fixed: translate(locale, 'catalog.school.exams.fixed'),
    random: translate(locale, 'catalog.school.exams.random'),
    invalidDuration: translate(locale, 'catalog.school.exams.invalidDuration'),
    invalidAttempts: translate(locale, 'catalog.school.exams.invalidAttempts'),
    invalidScore: translate(locale, 'catalog.school.exams.invalidScore'),
    invalidRange: translate(locale, 'catalog.school.exams.invalidRange'),
  };
  const v5ExamQuestion = {
    title: translate(locale, 'catalog.school.questions.title'),
    objectiveTitle: translate(locale, 'catalog.school.questions.objectiveTitle'),
    prompt: translate(locale, 'catalog.school.questions.prompt'),
    score: translate(locale, 'catalog.school.questions.score'),
    files: translate(locale, 'catalog.school.questions.files'),
    filesHint: translate(locale, 'catalog.school.questions.filesHint'),
    policy: translate(locale, 'catalog.school.questions.policy'),
    allTypes: translate(locale, 'catalog.school.questions.allTypes'),
    noTypes: translate(locale, 'catalog.school.questions.noTypes'),
    save: translate(locale, 'catalog.school.questions.save'),
    edit: translate(locale, 'catalog.school.questions.edit'),
    order: translate(locale, 'catalog.school.questions.order'),
    invalidOrder: translate(locale, 'catalog.school.questions.invalidOrder'),
    invalidScore: translate(locale, 'catalog.school.questions.invalidScore'),
    invalidLimits: translate(locale, 'catalog.school.questions.invalidLimits'),
    invalidOptions: translate(locale, 'catalog.school.questions.invalidOptions'),
    done: translate(locale, 'catalog.school.questions.done'),
    remove: translate(locale, 'catalog.school.questions.remove'),
    removeTitle: translate(locale, 'catalog.school.questions.removeTitle'),
    removeDescription: translate(locale, 'catalog.school.questions.removeDescription'),
    question: translate(locale, 'catalog.school.questions.question'),
    version: translate(locale, 'catalog.school.questions.version'),
    draft: translate(locale, 'catalog.school.questions.draft'),
    latest: translate(locale, 'catalog.school.questions.latest'),
    changed: translate(locale, 'catalog.school.questions.changed'),
  };
  const v5Attendance = {
    save: translate(locale, 'catalog.school.attendance.save'),
    search: translate(locale, 'catalog.school.attendance.search'),
    rowHint: translate(locale, 'catalog.school.attendance.rowHint'),
    status: translate(locale, 'catalog.school.attendance.status'),
    statusHints: {
      Present: translate(locale, 'catalog.school.attendance.statusHints.present'),
      Absent: translate(locale, 'catalog.school.attendance.statusHints.absent'),
      Late: translate(locale, 'catalog.school.attendance.statusHints.late'),
      Excused: translate(locale, 'catalog.school.attendance.statusHints.excused'),
    },
    reason: translate(locale, 'catalog.school.attendance.reason'),
    stageCorrection: translate(locale, 'catalog.school.attendance.stageCorrection'),
    stage: translate(locale, 'catalog.school.attendance.stage'),
    correctTitle: (name: string) =>
      translate(locale, 'catalog.school.attendance.correctTitle', { name: String(name) }),
    chooseTitle: (name: string) =>
      translate(locale, 'catalog.school.attendance.chooseTitle', { name: String(name) }),
    rowLabel: (name: string) =>
      translate(locale, 'catalog.school.attendance.rowLabel', { name: String(name) }),
    sessionContext: (day: string, title: string) =>
      translate(locale, 'catalog.school.attendance.sessionContext', {
        day: String(day),
        title: String(title),
      }),
    policy: translate(locale, 'catalog.school.attendance.policy'),
    pendingStatus: (previous: string, next: string) =>
      translate(locale, 'catalog.school.attendance.pendingStatus', {
        previous: String(previous),
        next: String(next),
      }),
    pendingReason: (status: string) =>
      translate(locale, 'catalog.school.attendance.pendingReason', { status: String(status) }),
    pendingCount: (count: string) =>
      translate(locale, 'catalog.school.attendance.pendingCount', { count: String(count) }),
    saved: translate(locale, 'catalog.school.attendance.saved'),
    review: translate(locale, 'catalog.school.attendance.review'),
    reviewHint: translate(locale, 'catalog.school.attendance.reviewHint'),
    reviewChanged: translate(locale, 'catalog.school.attendance.reviewChanged'),
    conflict: translate(locale, 'catalog.school.attendance.conflict'),
    conflictHint: translate(locale, 'catalog.school.attendance.conflictHint'),
    uncertain: translate(locale, 'catalog.school.attendance.uncertain'),
    alreadyCurrent: translate(locale, 'catalog.school.attendance.alreadyCurrent'),
    member: translate(locale, 'catalog.school.attendance.member'),
    memberUnavailable: translate(locale, 'catalog.school.attendance.memberUnavailable'),
    missingRow: (index: string) =>
      translate(locale, 'catalog.school.attendance.missingRow', { index: String(index) }),
    discardThis: translate(locale, 'catalog.school.attendance.discardThis'),
    yourChoice: translate(locale, 'catalog.school.attendance.yourChoice'),
    latestStatus: translate(locale, 'catalog.school.attendance.latestStatus'),
    latest: translate(locale, 'catalog.school.attendance.latest'),
    acceptLatest: translate(locale, 'catalog.school.attendance.acceptLatest'),
    unknownName: translate(locale, 'catalog.school.attendance.unknownName'),
    namesUnavailable: translate(locale, 'catalog.school.attendance.namesUnavailable'),
    noMatch: translate(locale, 'catalog.school.attendance.noMatch'),
    empty: translate(locale, 'catalog.school.attendance.empty'),
    noHistory: translate(locale, 'catalog.school.attendance.noHistory'),
    recordedStatus: (status: string) =>
      translate(locale, 'catalog.school.attendance.recordedStatus', { status: String(status) }),
    otherCounts: (excused: string, pending: string) =>
      translate(locale, 'catalog.school.attendance.otherCounts', {
        excused: String(excused),
        pending: String(pending),
      }),
    discardInvalid: translate(locale, 'catalog.school.attendance.discardInvalid'),
  };
  const v5Sessions = {
    title: translate(locale, 'catalog.school.sessions.title'),
    start: translate(locale, 'catalog.school.sessions.start'),
    end: translate(locale, 'catalog.school.sessions.end'),
    link: translate(locale, 'catalog.school.sessions.link'),
    save: translate(locale, 'catalog.school.sessions.save'),
    reviewHint: translate(locale, 'catalog.school.sessions.reviewHint'),
    resources: translate(locale, 'catalog.school.sessions.resources'),
    joinOnline: translate(locale, 'catalog.school.sessions.joinOnline'),
    resourcesHint: translate(locale, 'catalog.school.sessions.resourcesHint'),
    official: translate(locale, 'catalog.school.sessions.official'),
    officialHint: translate(locale, 'catalog.school.sessions.officialHint'),
    officialUnavailable: translate(locale, 'catalog.school.sessions.officialUnavailable'),
    time: translate(locale, 'catalog.school.sessions.time'),
    teacher: translate(locale, 'catalog.school.sessions.teacher'),
    timeRange: (day: string, start: string, end: string) =>
      translate(locale, 'catalog.school.sessions.timeRange', {
        day: String(day),
        start: String(start),
        end: String(end),
      }),
    timeBetween: (start: string, end: string) =>
      translate(locale, 'catalog.school.sessions.timeBetween', {
        start: String(start),
        end: String(end),
      }),
    session: translate(locale, 'catalog.school.sessions.session'),
    complete: translate(locale, 'catalog.school.sessions.complete'),
    completeAction: translate(locale, 'catalog.school.sessions.completeAction'),
    recorded: translate(locale, 'catalog.school.sessions.recorded'),
    recordedCount: (count: string, total: string) =>
      translate(locale, 'catalog.school.sessions.recordedCount', {
        count: String(count),
        total: String(total),
      }),
    reviewed: translate(locale, 'catalog.school.sessions.reviewed'),
    completePolicy: translate(locale, 'catalog.school.sessions.completePolicy'),
    cancelPolicy: translate(locale, 'catalog.school.sessions.cancelPolicy'),
    changed: translate(locale, 'catalog.school.sessions.changed'),
    latest: translate(locale, 'catalog.school.sessions.latest'),
    attendance: translate(locale, 'catalog.school.sessions.attendance'),
    myAttendance: translate(locale, 'catalog.school.sessions.myAttendance'),
  };
  const v4_more = translate(locale, 'catalog.controls.v4More');
  const liveFigmaAccount = {
    visibility: translate(locale, 'catalog.account.actions.visibility'),
    phoneVisibility: translate(locale, 'catalog.account.actions.phoneVisibility'),
    phoneDiscovery: translate(locale, 'catalog.account.actions.phoneDiscovery'),
    startConversation: translate(locale, 'catalog.account.actions.startConversation'),
    connections: translate(locale, 'catalog.account.actions.connections'),
    messageRequests: translate(locale, 'catalog.account.actions.messageRequests'),
    messageRequestsHint: translate(locale, 'catalog.account.actions.messageRequestsHint'),
    discoveryHint: translate(locale, 'catalog.account.actions.discoveryHint'),
    morePrivacy: translate(locale, 'catalog.account.actions.morePrivacy'),
    devices: translate(locale, 'catalog.account.actions.devices'),
    thisDevice: translate(locale, 'catalog.account.actions.thisDevice'),
    otherSessions: translate(locale, 'catalog.account.actions.otherSessions'),
    currentSession: translate(locale, 'catalog.account.actions.currentSession'),
    revokeOthers: translate(locale, 'catalog.account.actions.revokeOthers'),
    sessionContactsHint: translate(locale, 'catalog.account.actions.sessionContactsHint'),
  };
  const liveFigmaConversation = {
    accountContacts: translate(locale, 'catalog.messages.conversation.accountContacts'),
    newGroupHint: translate(locale, 'catalog.messages.conversation.newGroupHint'),
    newChannelHint: translate(locale, 'catalog.messages.conversation.newChannelHint'),
    newContactHint: translate(locale, 'catalog.messages.conversation.newContactHint'),
    conversationInfo: translate(locale, 'catalog.messages.conversation.conversationInfo'),
    conversationMedia: translate(locale, 'catalog.messages.conversation.conversationMedia'),
    createPersonalGroup: translate(locale, 'catalog.messages.conversation.createPersonalGroup'),
    selectGroupMembers: translate(locale, 'catalog.messages.conversation.selectGroupMembers'),
    groupLead: translate(locale, 'catalog.messages.conversation.groupLead'),
    groupLeadHint: translate(locale, 'catalog.messages.conversation.groupLeadHint'),
    groupDescription: translate(locale, 'catalog.messages.conversation.groupDescription'),
    groupPrivacy: translate(locale, 'catalog.messages.conversation.groupPrivacy'),
    groupCreationHint: translate(locale, 'catalog.messages.conversation.groupCreationHint'),
    groupInviteHint: translate(locale, 'catalog.messages.conversation.groupInviteHint'),
  };
  const v4Text = {
    weeklyRule: translate(locale, 'catalog.account.settings.weeklyRule'),
    weeklyNew: translate(locale, 'catalog.account.settings.weeklyNew'),
    day: translate(locale, 'catalog.account.settings.day'),
    startTime: translate(locale, 'catalog.account.settings.startTime'),
    duration: translate(locale, 'catalog.account.settings.duration'),
    range: translate(locale, 'catalog.account.settings.range'),
    startDate: translate(locale, 'catalog.account.settings.startDate'),
    endDate: translate(locale, 'catalog.account.settings.endDate'),
    sessionTitle: translate(locale, 'catalog.account.settings.sessionTitle'),
    meetingLink: translate(locale, 'catalog.account.settings.meetingLink'),
    zone: translate(locale, 'catalog.account.settings.zone'),
    reviewRule: translate(locale, 'catalog.account.settings.reviewRule'),
    saveRule: translate(locale, 'catalog.account.settings.saveRule'),
    generatedSessions: translate(locale, 'catalog.account.settings.generatedSessions'),
    lastRule: translate(locale, 'catalog.account.settings.lastRule'),
    editRule: translate(locale, 'catalog.account.settings.editRule'),
    applyFrom: translate(locale, 'catalog.account.settings.applyFrom'),
    ruleInvalid: translate(locale, 'catalog.account.settings.ruleInvalid'),
    sessionComplete: translate(locale, 'catalog.account.settings.sessionComplete'),
    sessionCompleteHint: translate(locale, 'catalog.account.settings.sessionCompleteHint'),
    weekdays: [
      translate(locale, 'catalog.account.settings.weekdays.item1'),
      translate(locale, 'catalog.account.settings.weekdays.item2'),
      translate(locale, 'catalog.account.settings.weekdays.item3'),
      translate(locale, 'catalog.account.settings.weekdays.item4'),
      translate(locale, 'catalog.account.settings.weekdays.item5'),
      translate(locale, 'catalog.account.settings.weekdays.item6'),
      translate(locale, 'catalog.account.settings.weekdays.item7'),
    ],
    largerText: translate(locale, 'catalog.account.settings.largerText'),
    largerTextHint: translate(locale, 'catalog.account.settings.largerTextHint'),
    reduceMotion: translate(locale, 'catalog.account.settings.reduceMotion'),
    reduceMotionHint: translate(locale, 'catalog.account.settings.reduceMotionHint'),
    classes: translate(locale, 'catalog.account.settings.classes'),
    course: translate(locale, 'catalog.account.settings.course'),
    period: translate(locale, 'catalog.account.settings.period'),
    capacity: translate(locale, 'catalog.account.settings.capacity'),
    status: translate(locale, 'catalog.account.settings.status'),
    selectedClass: translate(locale, 'catalog.account.settings.selectedClass'),
    activeClasses: translate(locale, 'catalog.account.settings.activeClasses'),
    totalCapacity: translate(locale, 'catalog.account.settings.totalCapacity'),
    periods: translate(locale, 'catalog.account.settings.periods'),
    classMembers: translate(locale, 'catalog.account.settings.classMembers'),
    sessions: translate(locale, 'catalog.account.settings.sessions'),
    classResources: translate(locale, 'catalog.account.settings.classResources'),
    reports: translate(locale, 'catalog.account.settings.reports'),
    selectClass: translate(locale, 'catalog.account.settings.selectClass'),
    openClass: translate(locale, 'catalog.account.settings.openClass'),
    noClass: translate(locale, 'catalog.account.settings.noClass'),
    classListHint: translate(locale, 'catalog.account.settings.classListHint'),
    folders: translate(locale, 'catalog.account.settings.folders'),
    newFolder: translate(locale, 'catalog.account.settings.newFolder'),
    editFolder: translate(locale, 'catalog.account.settings.editFolder'),
    folderName: translate(locale, 'catalog.account.settings.folderName'),
    folderUnread: translate(locale, 'catalog.account.settings.folderUnread'),
    folderRules: translate(locale, 'catalog.account.settings.folderRules'),
    folderTypes: translate(locale, 'catalog.account.settings.folderTypes'),
    folderTypePending: translate(locale, 'catalog.account.settings.folderTypePending'),
    folderEmpty: translate(locale, 'catalog.account.settings.folderEmpty'),
    folderEmptyHint: translate(locale, 'catalog.account.settings.folderEmptyHint'),
    deleteFolder: translate(locale, 'catalog.account.settings.deleteFolder'),
    deleteFolderHint: translate(locale, 'catalog.account.settings.deleteFolderHint'),
    save: translate(locale, 'catalog.account.settings.save'),
    create: translate(locale, 'catalog.account.settings.create'),
    remove: translate(locale, 'catalog.account.settings.remove'),
    cancel: translate(locale, 'catalog.account.settings.cancel'),
    back: translate(locale, 'catalog.account.settings.back'),
    more: translate(locale, 'catalog.account.settings.more'),
    poll: translate(locale, 'catalog.account.settings.poll'),
    newPoll: translate(locale, 'catalog.account.settings.newPoll'),
    question: translate(locale, 'catalog.account.settings.question'),
    option: translate(locale, 'catalog.account.settings.option'),
    options: translate(locale, 'catalog.account.settings.options'),
    configureOptions: translate(locale, 'catalog.account.settings.configureOptions'),
    applyOptions: translate(locale, 'catalog.account.settings.applyOptions'),
    addOption: translate(locale, 'catalog.account.settings.addOption'),
    multiple: translate(locale, 'catalog.account.settings.multiple'),
    anonymous: translate(locale, 'catalog.account.settings.anonymous'),
    multipleHint: translate(locale, 'catalog.account.settings.multipleHint'),
    anonymousHint: translate(locale, 'catalog.account.settings.anonymousHint'),
    quiz: translate(locale, 'catalog.account.settings.quiz'),
    isQuiz: translate(locale, 'catalog.account.settings.isQuiz'),
    correctOption: translate(locale, 'catalog.account.settings.correctOption'),
    explanation: translate(locale, 'catalog.account.settings.explanation'),
    publishPoll: translate(locale, 'catalog.account.settings.publishPoll'),
    publishQuiz: translate(locale, 'catalog.account.settings.publishQuiz'),
    vote: translate(locale, 'catalog.account.settings.vote'),
    results: translate(locale, 'catalog.account.settings.results'),
    closePoll: translate(locale, 'catalog.account.settings.closePoll'),
    closePollHint: translate(locale, 'catalog.account.settings.closePollHint'),
    totalVoters: translate(locale, 'catalog.account.settings.totalVoters'),
    voters: translate(locale, 'catalog.account.settings.voters'),
    checklist: translate(locale, 'catalog.account.settings.checklist'),
    newChecklist: translate(locale, 'catalog.account.settings.newChecklist'),
    editChecklist: translate(locale, 'catalog.account.settings.editChecklist'),
    title: translate(locale, 'catalog.account.settings.title'),
    item: translate(locale, 'catalog.account.settings.item'),
    addItem: translate(locale, 'catalog.account.settings.addItem'),
    mode: translate(locale, 'catalog.account.settings.mode'),
    personal: translate(locale, 'catalog.account.settings.personal'),
    collaborative: translate(locale, 'catalog.account.settings.collaborative'),
    publishChecklist: translate(locale, 'catalog.account.settings.publishChecklist'),
    completed: translate(locale, 'catalog.account.settings.completed'),
    scheduled: translate(locale, 'catalog.account.settings.scheduled'),
    schedule: translate(locale, 'catalog.account.settings.schedule'),
    scheduleAt: translate(locale, 'catalog.account.settings.scheduleAt'),
    text: translate(locale, 'catalog.account.settings.text'),
    scheduleSubmit: translate(locale, 'catalog.account.settings.scheduleSubmit'),
    cancelSchedule: translate(locale, 'catalog.account.settings.cancelSchedule'),
    cancelScheduleHint: translate(locale, 'catalog.account.settings.cancelScheduleHint'),
    scheduledEmpty: translate(locale, 'catalog.account.settings.scheduledEmpty'),
    localTime: translate(locale, 'catalog.account.settings.localTime'),
    invalidTime: translate(locale, 'catalog.account.settings.invalidTime'),
    validation: translate(locale, 'catalog.account.settings.validation'),
    sent: translate(locale, 'catalog.account.settings.sent'),
    waiting: translate(locale, 'catalog.account.settings.waiting'),
    loadMore: translate(locale, 'catalog.account.settings.loadMore'),
    preview: translate(locale, 'catalog.account.settings.preview'),
    unavailable: translate(locale, 'catalog.account.settings.unavailable'),
    phoneChange: translate(locale, 'catalog.account.settings.phoneChange'),
    deleteAccount: translate(locale, 'catalog.account.settings.deleteAccount'),
    support: translate(locale, 'catalog.account.settings.support'),
    supportTicket: translate(locale, 'catalog.account.settings.supportTicket'),
    proposalHint: translate(locale, 'catalog.account.settings.proposalHint'),
    helpArticle: translate(locale, 'catalog.account.settings.helpArticle'),
    helpDescription: translate(locale, 'catalog.account.settings.helpDescription'),
    helpIntro: translate(locale, 'catalog.account.settings.helpIntro'),
    helpBody: translate(locale, 'catalog.account.settings.helpBody'),
    helpPrivacy: translate(locale, 'catalog.account.settings.helpPrivacy'),
    helpPrivacyBody: translate(locale, 'catalog.account.settings.helpPrivacyBody'),
    appearance: translate(locale, 'catalog.account.settings.appearance'),
    reading: translate(locale, 'catalog.account.settings.reading'),
    communication: translate(locale, 'catalog.account.settings.communication'),
    install: translate(locale, 'catalog.account.settings.install'),
    noMessages: translate(locale, 'catalog.account.settings.noMessages'),
    searchNoResult: translate(locale, 'catalog.account.settings.searchNoResult'),
    retry: translate(locale, 'catalog.account.settings.retry'),
    pending: translate(locale, 'catalog.account.settings.pending'),
    versionConflict: translate(locale, 'catalog.account.settings.versionConflict'),
    refresh: translate(locale, 'catalog.account.settings.refresh'),
    pollUnavailable: translate(locale, 'catalog.account.settings.pollUnavailable'),
    checklistUnavailable: translate(locale, 'catalog.account.settings.checklistUnavailable'),
    backendDependency: translate(locale, 'catalog.account.settings.backendDependency'),
    conversationTools: translate(locale, 'catalog.account.settings.conversationTools'),
  };
  const text_d16d0813e64f = translate(locale, 'catalog.account.layout.shared.absolute');
  const text_698302cf1af6 = translate(locale, 'catalog.account.error.error.title');
  const text_9d597bedb5fd = translate(locale, 'catalog.account.error.error.description');
  const text_be9b8b4f2b98 = translate(locale, 'catalog.account.error.error.label');
  const text_3ddc4fb260f2 = translate(locale, 'catalog.account.layout.shared.default');
  const text_9f26748fd7d4 = translate(locale, 'catalog.account.layout.shared.template');
  const text_5d42da0bfff2 = translate(locale, 'catalog.account.layout.shared.description');
  const brand_name = translate(locale, 'catalog.brand.name');
  const text_b2e9c858df63 = translate(locale, 'catalog.account.layout.rootLayout.label');
  const text_e45237af4393 = translate(locale, 'catalog.account.manifest.manifest.description');
  const navigation_education = translate(locale, 'catalog.controls.navigationEducation');
  const navigation_messages = translate(locale, 'catalog.controls.navigationMessages');
  const text_34878975f201 = translate(locale, 'catalog.account.notFound.notFound.title');
  const text_cdbeb6525b01 = translate(locale, 'catalog.account.notFound.notFound.label');
  const text_afe183ddd169 = translate(locale, 'catalog.account.useUnsavedChanges.follow.label');
  const text_3e23e3fb6347 = translate(locale, 'catalog.controls.brand.brandMark.ariaLabel');
  const text_df535a7ee41d = translate(locale, 'catalog.controls.confirmAction.confirmAction.label');
  const text_fa7af603d430 = translate(
    locale,
    'catalog.controls.confirmAction.confirmAction.labelVariant2',
  );
  const text_fc2867f048ea = translate(
    locale,
    'catalog.controls.confirmAction.confirmAction.labelVariant3',
  );
  const text_6c3f309202ba = translate(
    locale,
    'catalog.controls.connectionNotice.connectionNotice.description',
  );
  const text_e295c9d4fa1a = translate(
    locale,
    'catalog.controls.connectionNotice.connectionNotice.descriptionVariant2',
  );
  const text_3e76fdc3cf0b = translate(
    locale,
    'catalog.controls.connectionNotice.connectionNotice.ariaLabel',
  );
  const text_8b30165d42c3 = translate(locale, 'catalog.school.memberDirectory.shared.label');
  const text_46b599145ed6 = translate(locale, 'catalog.school.managerClass.managerClass.label');
  const text_69c1e5b1fe20 = translate(locale, 'catalog.account.pages.personalProfile.label');
  const text_5903c1c121cb = translate(
    locale,
    'catalog.account.pages.personalProfile.labelVariant2',
  );
  const text_74190f4bb095 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditor.rows',
  );
  const text_68d7eb08efbc = translate(locale, 'catalog.school.directory.classRoster.label');
  const text_3fe7ba4a2131 = translate(
    locale,
    'catalog.account.pages.personalProfile.labelVariant3',
  );
  const text_e85db0fb2a48 = translate(locale, 'catalog.school.managerHome.managerHome.label');
  const text_48ba2fffd7f8 = translate(locale, 'catalog.controls.states.shared.scheduled');
  const text_6cfe19c556aa = translate(locale, 'catalog.controls.states.shared.completed');
  const text_7a56ac65be94 = translate(locale, 'catalog.controls.states.shared.revoked');
  const text_40284b78e717 = translate(locale, 'catalog.controls.states.shared.present');
  const text_921c15ca4d6d = translate(locale, 'catalog.controls.states.shared.absent');
  const text_5d5d32eb4327 = translate(locale, 'catalog.controls.states.shared.late');
  const text_85a79064a177 = translate(locale, 'catalog.controls.states.shared.excused');
  const text_caac18ea6580 = translate(locale, 'catalog.controls.states.shared.pending');
  const text_68bfe264e2cf = translate(locale, 'catalog.resources.catalog.sourceCatalog.label');
  const text_bbd429973d6e = translate(locale, 'catalog.controls.states.shared.failed');
  const text_9f2a436a61f3 = translate(
    locale,
    'catalog.navigation.notificationLink.notificationLink.ariaLabel',
  );
  const text_57400196e6de = translate(locale, 'catalog.school.creationPages.classCreator.rows');
  const text_5f681ac52334 = translate(locale, 'catalog.school.directory.catalogPicker.title');
  const text_76e5a8315199 = translate(locale, 'catalog.school.personRecords.existingPerson.label');
  const auth_phoneLabel = translate(locale, 'catalog.auth.phoneLabel');
  const text_173fec6019a6 = translate(
    locale,
    'catalog.account.profileEdit.personalProfileEdit.label',
  );
  const text_ecaf3518c67b = translate(locale, 'catalog.school.personRecords.personEditor.rows');
  const text_f7c6ee7ceb27 = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.ariaLabel',
  );
  const text_fde889f86d84 = translate(
    locale,
    'catalog.school.memberDirectory.memberDirectory.label',
  );
  const text_628d512903fe = translate(locale, 'catalog.school.invitations.invitationCard.label');
  const text_8a52f7bc3f5c = translate(locale, 'catalog.resources.catalog.sourceFrame.title');
  const text_b55501074dc5 = translate(locale, 'catalog.school.managerReports.reportData.columns');
  const text_aaf7c2e138a5 = translate(
    locale,
    'catalog.school.managerReports.reportData.columnsVariant2',
  );
  const text_a3fa2a3ffcb9 = translate(locale, 'catalog.controls.states.shared.active');
  const text_3f42a06dca7e = translate(
    locale,
    'catalog.school.managerReports.reportData.columnsVariant3',
  );
  const text_70786012eed4 = translate(locale, 'catalog.school.creationPages.sessionCreator.label');
  const text_ac2d64a54b28 = translate(locale, 'catalog.controls.dialog.dialogContent.label');
  const text_313cbecb4dd3 = translate(
    locale,
    'catalog.messages.messageActions.messageActions.label',
  );
  const text_aa2e6cea4edd = translate(
    locale,
    'catalog.controls.jalaliDateInput.jalaliDateInput.label',
  );
  const text_9675d1e1f4e2 = translate(
    locale,
    'catalog.controls.jalaliDateInput.jalaliDateInput.labelVariant2',
  );
  const text_e3211dce980c = translate(locale, 'catalog.controls.jalaliDateInput.decorate.label');
  const text_401b4bf7fd95 = translate(
    locale,
    'catalog.controls.jalaliDateInput.decorate.labelVariant2',
  );
  const text_6f32eaf56515 = translate(
    locale,
    'catalog.controls.jalaliDateInput.decorate.labelVariant3',
  );
  const text_0d20732d1cce = translate(
    locale,
    'catalog.controls.jalaliDateInput.decorate.labelVariant4',
  );
  const text_76abcc3c38cf = translate(
    locale,
    'catalog.controls.jalaliDateInput.decorate.labelVariant5',
  );
  const text_11029c92c84b = translate(
    locale,
    'catalog.controls.jalaliDateInput.decorate.labelVariant6',
  );
  const text_6fab8bd45895 = translate(
    locale,
    'catalog.controls.jalaliDateInput.decorate.labelVariant7',
  );
  const text_9f129764c164 = translate(
    locale,
    'catalog.controls.jalaliDateInput.decorate.labelVariant8',
  );
  const text_46ad15777dc0 = translate(
    locale,
    'catalog.controls.jalaliDateInput.decorate.labelVariant9',
  );
  const text_fa95e25fd538 = translate(
    locale,
    'catalog.controls.jalaliDateInput.decorate.labelVariant10',
  );
  const text_74d72b104059 = translate(
    locale,
    'catalog.controls.jalaliDateInput.decorate.labelVariant11',
  );
  const text_9699c34220a4 = translate(
    locale,
    'catalog.controls.jalaliDateInput.decorate.labelVariant12',
  );
  const text_7aa4140b0d61 = translate(
    locale,
    'catalog.controls.jalaliDateInput.jalaliDateInput.placeholder',
  );
  const text_1097f8d4306d = translate(
    locale,
    'catalog.controls.jalaliDateInput.jalaliDateInput.placeholderVariant2',
  );
  const text_2d85945743f6 = translate(
    locale,
    'catalog.controls.jalaliDateInput.jalaliDateInput.ariaLabel',
  );
  const text_d220baef32d8 = translate(
    locale,
    'catalog.controls.jalaliDateInput.jalaliDateInput.ariaLabelVariant2',
  );
  const text_91dd003a74aa = translate(
    locale,
    'catalog.controls.jalaliDateInput.jalaliDateInput.hint',
  );
  const text_d16616ab5bf1 = translate(locale, 'catalog.controls.states.loadingSkeleton.ariaLabel');
  const text_757df1f837e6 = translate(locale, 'catalog.controls.states.emptyState.label');
  const text_1ca6ac3cbcd2 = translate(locale, 'catalog.controls.states.emptyState.labelVariant2');
  const text_8c44f9f4897d = translate(locale, 'catalog.controls.states.errorState.heading');
  const text_90bcbe61d1bd = translate(locale, 'catalog.controls.states.errorState.headingVariant2');
  const text_b4d89ec3251c = translate(locale, 'catalog.controls.states.errorState.headingVariant3');
  const text_dc60f0f99394 = translate(locale, 'catalog.controls.states.errorState.description');
  const text_825e019cb09c = translate(
    locale,
    'catalog.controls.states.errorState.descriptionVariant2',
  );
  const text_fa629a79068a = translate(
    locale,
    'catalog.controls.states.errorState.descriptionVariant3',
  );
  const text_ee748e945c4c = translate(locale, 'catalog.controls.states.errorState.hint');
  const text_6d2ae6f38c3f = translate(locale, 'catalog.controls.states.errorState.label');
  const text_47eab78b8d28 = translate(locale, 'catalog.controls.states.errorState.ariaLabel');
  const text_701d5d7a86f9 = translate(locale, 'catalog.controls.states.shared.suspended');
  const text_4e67bd8e3482 = translate(locale, 'catalog.controls.states.shared.inactive');
  const text_996db6061aa9 = translate(locale, 'catalog.controls.states.shared.ended');
  const text_479574e266a4 = translate(locale, 'catalog.controls.states.shared.accepted');
  const text_c7009e8ab420 = translate(locale, 'catalog.controls.states.shared.declined');
  const text_bc6ca677cef7 = translate(locale, 'catalog.controls.states.shared.withdrawn');
  const text_79c60749cb2d = translate(locale, 'catalog.controls.states.shared.needsAttention');
  const text_816e807fc9be = translate(locale, 'catalog.controls.states.shared.requested');
  const text_2d59208c2547 = translate(locale, 'catalog.controls.states.shared.organizationCreated');
  const text_34b74ade8ade = translate(
    locale,
    'catalog.controls.states.shared.subscriptionAssigned',
  );
  const text_a594ddb6bc9c = translate(
    locale,
    'catalog.controls.states.shared.managerInvitationCreated',
  );
  const text_e4f1cf0d1e04 = translate(locale, 'catalog.controls.states.shared.published');
  const text_410c47c7f8b7 = translate(locale, 'catalog.controls.states.shared.draft');
  const text_5b81f53beda1 = translate(locale, 'catalog.controls.states.shared.submitted');
  const text_66b7ccc12b86 = translate(locale, 'catalog.controls.states.shared.inProgress');
  const text_7d22293a046b = translate(locale, 'catalog.controls.states.shared.finalized');
  const text_c6bbfd166b33 = translate(locale, 'catalog.controls.states.shared.closed');
  const text_9defd77e1a5d = translate(locale, 'catalog.controls.states.shared.archived');
  const text_65f21708171c = translate(locale, 'catalog.controls.states.shared.descriptive');
  const text_8fc194cdb8aa = translate(
    locale,
    'catalog.controls.states.shared.objectiveSingleChoice',
  );
  const text_7e138dc09ad6 = translate(locale, 'catalog.controls.states.shared.expired');
  const text_8bcc64d644fd = translate(locale, 'catalog.controls.states.shared.pendingPayment');
  const text_337a6e199e8e = translate(locale, 'catalog.controls.states.shared.notStarted');
  const text_a7e7988e2ad3 = translate(
    locale,
    'catalog.controls.states.shared.subscriptionActivationPending',
  );
  const text_8de717715873 = translate(
    locale,
    'catalog.controls.states.shared.subscriptionActivated',
  );
  const text_95769beb657d = translate(locale, 'catalog.controls.states.shared.provisioningPending');
  const text_74a167bdd61a = translate(locale, 'catalog.controls.states.shared.paid');
  const text_424a8f82124a = translate(locale, 'catalog.controls.states.shared.open');
  const text_f71cd91dad22 = translate(locale, 'catalog.controls.states.shared.inReview');
  const text_c4e27a602e9c = translate(locale, 'catalog.controls.states.shared.resolved');
  const text_8957887c2b2f = translate(locale, 'catalog.controls.states.shared.personal');
  const text_546832e64b74 = translate(locale, 'catalog.controls.states.shared.organization');
  const text_bb8b8f5b8bfc = translate(locale, 'catalog.controls.states.shared.direct');
  const text_774668d4acc7 = translate(locale, 'catalog.controls.states.shared.group');
  const text_2db356b462dd = translate(locale, 'catalog.controls.states.shared.channel');
  const text_f07a81a06253 = translate(locale, 'catalog.controls.states.statusBadge.label');
  const text_97c4b62c6c33 = translate(locale, 'catalog.controls.states.updatedAt.label');
  const text_330525bbfa1f = translate(locale, 'catalog.account.navigation.shared.manager');
  const text_2000c11f322c = translate(locale, 'catalog.account.navigation.shared.teacher');
  const text_fbd179d162db = translate(locale, 'catalog.account.navigation.shared.student');
  const text_dcc74caa0918 = translate(locale, 'catalog.account.navigation.shared.parent');
  const navigation_extracurricular = translate(
    locale,
    'catalog.controls.navigationExtracurricular',
  );
  const navigation_assistant = translate(locale, 'catalog.controls.navigationAssistant');
  const navigation_profile = translate(locale, 'catalog.controls.navigationProfile');
  const text_53e6fda46753 = translate(locale, 'catalog.auth.authLayout.authLayout.ariaLabel');
  const common_back = translate(locale, 'catalog.controls.commonBack');
  const loginPresentation = {
    name: translate(locale, 'catalog.auth.presentation.name'),
    phoneTitle: translate(locale, 'catalog.auth.presentation.phoneTitle'),
    documentTitle: translate(locale, 'catalog.auth.presentation.documentTitle'),
    headerHint: translate(locale, 'catalog.auth.presentation.headerHint'),
    accountLabel: translate(locale, 'catalog.auth.presentation.accountLabel'),
    codeTitle: translate(locale, 'catalog.auth.presentation.codeTitle'),
    phoneIntro: translate(locale, 'catalog.auth.presentation.phoneIntro'),
    brandCaption: translate(locale, 'catalog.auth.presentation.brandCaption'),
    heroTitle: translate(locale, 'catalog.auth.presentation.heroTitle'),
    heroDescription: translate(locale, 'catalog.auth.presentation.heroDescription'),
    educationFeature: translate(locale, 'catalog.auth.presentation.educationFeature'),
    messagesFeature: translate(locale, 'catalog.auth.presentation.messagesFeature'),
    assistantFeature: translate(locale, 'catalog.auth.presentation.assistantFeature'),
    steps: translate(locale, 'catalog.auth.presentation.steps'),
    phoneStep: translate(locale, 'catalog.auth.presentation.phoneStep'),
    codeStep: translate(locale, 'catalog.auth.presentation.codeStep'),
    phoneStepNumber: translate(locale, 'catalog.auth.presentation.phoneStepNumber'),
    codeStepNumber: translate(locale, 'catalog.auth.presentation.codeStepNumber'),
  };
  const deviceContacts = {
    title: translate(locale, 'catalog.messages.deviceContacts.title'),
    hint: translate(locale, 'catalog.messages.deviceContacts.hint'),
    privacy: translate(locale, 'catalog.messages.deviceContacts.privacy'),
    choose: translate(locale, 'catalog.messages.deviceContacts.choose'),
    unsupported: translate(locale, 'catalog.messages.deviceContacts.unsupported'),
    manual: translate(locale, 'catalog.messages.deviceContacts.manual'),
    cancelled: translate(locale, 'catalog.messages.deviceContacts.cancelled'),
    denied: translate(locale, 'catalog.messages.deviceContacts.denied'),
    empty: translate(locale, 'catalog.messages.deviceContacts.empty'),
    limit: translate(locale, 'catalog.messages.deviceContacts.limit'),
    notFound: translate(locale, 'catalog.messages.deviceContacts.notFound'),
    progress: (current: string, total: string) =>
      translate(locale, 'catalog.messages.deviceContacts.progress', {
        current: String(current),
        total: String(total),
      }),
    found: (count: string) =>
      translate(locale, 'catalog.messages.deviceContacts.found', { count: String(count) }),
    view: (name: string) =>
      translate(locale, 'catalog.messages.deviceContacts.view', { name: String(name) }),
    add: translate(locale, 'catalog.messages.deviceContacts.add'),
    saved: translate(locale, 'catalog.messages.deviceContacts.saved'),
  };
  const assignmentUi = {
    chooseClass: translate(locale, 'catalog.school.submissions.chooseClass'),
    open: translate(locale, 'catalog.school.submissions.open'),
    deadline: translate(locale, 'catalog.school.submissions.deadline'),
    late: translate(locale, 'catalog.school.submissions.late'),
    allowed: translate(locale, 'catalog.school.submissions.allowed'),
    notAllowed: translate(locale, 'catalog.school.submissions.notAllowed'),
    responseHint: translate(locale, 'catalog.school.submissions.responseHint'),
    startTitle: translate(locale, 'catalog.school.submissions.startTitle'),
    startHint: translate(locale, 'catalog.school.submissions.startHint'),
    receiptHint: translate(locale, 'catalog.school.submissions.receiptHint'),
  };
  const liveFigmaMessaging = {
    inboxOptions: translate(locale, 'catalog.messages.inbox.inboxOptions'),
    files: translate(locale, 'catalog.messages.inbox.files'),
    libraryHint: translate(locale, 'catalog.messages.inbox.libraryHint'),
    muteHint: translate(locale, 'catalog.messages.inbox.muteHint'),
    addWithPhone: translate(locale, 'catalog.messages.inbox.addWithPhone'),
    personalContact: translate(locale, 'catalog.messages.inbox.personalContact'),
    blockReportHint: translate(locale, 'catalog.messages.inbox.blockReportHint'),
    accountConversations: translate(locale, 'catalog.messages.inbox.accountConversations'),
    conversationSearch: translate(locale, 'catalog.messages.inbox.conversationSearch'),
    savedHint: translate(locale, 'catalog.messages.inbox.savedHint'),
    archiveHint: translate(locale, 'catalog.messages.inbox.archiveHint'),
    foldersHint: translate(locale, 'catalog.messages.inbox.foldersHint'),
    preferencesHint: translate(locale, 'catalog.messages.inbox.preferencesHint'),
    replyHint: translate(locale, 'catalog.messages.inbox.replyHint'),
    editHint: translate(locale, 'catalog.messages.inbox.editHint'),
    copyHint: translate(locale, 'catalog.messages.inbox.copyHint'),
    forwardHint: translate(locale, 'catalog.messages.inbox.forwardHint'),
    pinHint: translate(locale, 'catalog.messages.inbox.pinHint'),
    deleteHint: translate(locale, 'catalog.messages.inbox.deleteHint'),
    settings: translate(locale, 'catalog.messages.inbox.settings'),
    personalMessenger: translate(locale, 'catalog.messages.inbox.personalMessenger'),
    settingsLead: translate(locale, 'catalog.messages.inbox.settingsLead'),
    settingsHint: translate(locale, 'catalog.messages.inbox.settingsHint'),
    notificationSettings: translate(locale, 'catalog.messages.inbox.notificationSettings'),
    notificationHint: translate(locale, 'catalog.messages.inbox.notificationHint'),
    privacySettings: translate(locale, 'catalog.messages.inbox.privacySettings'),
    privacyHint: translate(locale, 'catalog.messages.inbox.privacyHint'),
    syncHint: translate(locale, 'catalog.messages.inbox.syncHint'),
    blockReport: translate(locale, 'catalog.messages.inbox.blockReport'),
    decisionHint: translate(locale, 'catalog.messages.inbox.decisionHint'),
    block: translate(locale, 'catalog.messages.inbox.block'),
    blockHint: translate(locale, 'catalog.messages.inbox.blockHint'),
    report: translate(locale, 'catalog.messages.inbox.report'),
    reportHint: translate(locale, 'catalog.messages.inbox.reportHint'),
    reason: translate(locale, 'catalog.messages.inbox.reason'),
    spam: translate(locale, 'catalog.messages.inbox.spam'),
    submit: translate(locale, 'catalog.messages.inbox.submit'),
    chooseMessages: translate(locale, 'catalog.messages.inbox.chooseMessages'),
    moreMessages: translate(locale, 'catalog.messages.inbox.moreMessages'),
    noMessages: translate(locale, 'catalog.messages.inbox.noMessages'),
    attachment: translate(locale, 'catalog.messages.inbox.attachment'),
    partial: translate(locale, 'catalog.messages.inbox.partial'),
  };
  const text_8ec609305663 = translate(locale, 'catalog.account.accountHelp.phoneChange.label');
  const auth_codeLabel = translate(locale, 'catalog.auth.codeLabel');
  const auth_verify = translate(locale, 'catalog.controls.authVerify');
  const auth_requestCode = translate(locale, 'catalog.controls.authRequestCode');
  const text_cbe0e1ea7c4c = translate(
    locale,
    'catalog.account.accountHelp.phoneChange.labelVariant2',
  );
  const text_324357b2beef = translate(locale, 'catalog.auth.login.loginForm.hint');
  const text_b55a7e83c439 = translate(locale, 'catalog.auth.loginHelp.loginHelp.title');
  const text_a55bf6a5c36c = translate(locale, 'catalog.auth.loginHelp.loginHelp.description');
  const text_faa9d5e66033 = translate(locale, 'catalog.account.pages.personalHome.title');
  const text_d034f3bcfe7f = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.subtitle',
  );
  const text_8b4cb595cd35 = translate(locale, 'catalog.independent.frame.useFrameActions.label');
  const text_2224cd680a48 = translate(locale, 'catalog.independent.frame.frameNotice.title');
  const text_b90ffe172b6d = translate(locale, 'catalog.independent.frame.frameNotice.label');
  const text_57716070bbf6 = translate(locale, 'catalog.independent.connected.useClassDraft.label');
  const text_90b8655d7cce = translate(
    locale,
    'catalog.independent.connected.useClassDraft.labelVariant2',
  );
  const text_15270886eadd = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.label',
  );
  const text_740e6f513649 = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.labelVariant2',
  );
  const text_512b7d535f79 = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.labelVariant3',
  );
  const text_74c3aeacf724 = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.ariaLabel',
  );
  const text_80c38e90f3ff = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.ariaLabelVariant2',
  );
  const text_4a9ad5d23452 = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.heading',
  );
  const text_00d537cc94bc = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.headingVariant2',
  );
  const text_e33b10d290c6 = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.description',
  );
  const text_35c84a68f506 = translate(locale, 'catalog.controls.input.searchField.ariaLabel');
  const text_d047c7316e02 = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.labelVariant4',
  );
  const text_763a7141dfea = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.descriptionVariant2',
  );
  const text_8a15f3eba711 = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.descriptionVariant3',
  );
  const text_d77e2ea74d81 = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.labelVariant5',
  );
  const text_7c552fd97407 = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.headingVariant3',
  );
  const text_d8fc6a9ac464 = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.descriptionVariant4',
  );
  const text_f025323df559 = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.descriptionVariant5',
  );
  const text_ae57af37bd8e = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.headingVariant4',
  );
  const text_80516c4adbbe = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.descriptionVariant6',
  );
  const text_9c0bec309b99 = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.descriptionVariant7',
  );
  const text_7c8abbb43e1e = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.descriptionVariant8',
  );
  const text_2d5123fde88c = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.labelVariant6',
  );
  const text_7701570756c1 = translate(
    locale,
    'catalog.independent.connected.classRequestWizard.label',
  );
  const text_3a6f00dc84e1 = translate(
    locale,
    'catalog.independent.connected.classRequestWizard.labelVariant2',
  );
  const text_56bfaedd15bf = translate(
    locale,
    'catalog.independent.connected.classRequestWizard.labelVariant3',
  );
  const text_b7a54e700d6f = translate(
    locale,
    'catalog.independent.connected.classRequestWizard.labelVariant4',
  );
  const text_e5e36e24f2b7 = translate(
    locale,
    'catalog.school.memberDirectory.memberDirectory.dataLabel',
  );
  const text_c3e146dab247 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.label',
  );
  const text_22e1884c93fc = translate(
    locale,
    'catalog.independent.classMember.classMemberWorkspace.subtitle',
  );
  const text_2226ed46e579 = translate(
    locale,
    'catalog.messages.conversationPages.managementRows.title',
  );
  const text_a0d568059d0c = translate(
    locale,
    'catalog.independent.connected.classLifecyclePending.title',
  );
  const text_d896a143e687 = translate(
    locale,
    'catalog.independent.connected.classLifecyclePending.label',
  );
  const text_ac06972caa41 = translate(
    locale,
    'catalog.independent.connected.classLifecyclePending.labelVariant2',
  );
  const text_b178997648da = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.description',
  );
  const text_d2bf2d21c42a = translate(locale, 'catalog.independent.model.shared.submitted');
  const text_952c0b87e7ca = translate(locale, 'catalog.independent.model.shared.needsRevision');
  const text_10e8b9595ec0 = translate(locale, 'catalog.independent.model.shared.approved');
  const text_99f45229feff = translate(locale, 'catalog.independent.model.shared.provisioning');
  const text_ba1f3f7a99ea = translate(
    locale,
    'catalog.independent.model.shared.provisioningFailed',
  );
  const text_f0e31d24a6c1 = translate(locale, 'catalog.independent.model.shared.setup');
  const text_59b3401e2289 = translate(locale, 'catalog.independent.model.emptyClassDraft.capacity');
  const text_4f914334ef4d = translate(locale, 'catalog.independent.model.validateClassDraft.label');
  const text_6edbc574bccb = translate(
    locale,
    'catalog.independent.model.validateClassDraft.labelVariant2',
  );
  const text_89b07c876ce1 = translate(
    locale,
    'catalog.independent.model.validateClassDraft.labelVariant3',
  );
  const text_3f860a9bf2f2 = translate(locale, 'catalog.independent.model.requireVersion.label');
  const text_f7469ed3b23b = translate(locale, 'catalog.independent.model.requireClassMember.label');
  const text_2aa5723f1ea1 = translate(
    locale,
    'catalog.independent.model.requireClassManager.label',
  );
  const text_f717d6b7605b = translate(
    locale,
    'catalog.independent.model.requireAvailableCapacity.label',
  );
  const text_a63386a0bf02 = translate(
    locale,
    'catalog.independent.model.requireAvailableCapacity.labelVariant2',
  );
  const text_7168b7bf2f42 = translate(locale, 'catalog.account.shell.personalShellContent.label');
  const text_3b15ef5a6e60 = translate(locale, 'catalog.billing.commerceModel.shared.sourceCount');
  const text_4172b29c8925 = translate(locale, 'catalog.messages.inviteLinks.joinRequests.label');
  const text_1d488a965baa = translate(
    locale,
    'catalog.resources.catalog.sourceCatalog.labelVariant2',
  );
  const text_89e9053371c8 = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.ariaLabel',
  );
  const text_a624a1e41ffd = translate(locale, 'catalog.messages.media.transferMeter.hint');
  const text_f70724393adb = translate(
    locale,
    'catalog.billing.commerceModel.shared.activeLearners',
  );
  const text_9d936eeca4e2 = translate(locale, 'catalog.billing.commerceModel.shared.activeClasses');
  const text_09e7817faae8 = translate(locale, 'catalog.billing.commerceModel.shared.storageBytes');
  const text_7339f30732c3 = translate(locale, 'catalog.billing.commerceModel.shared.reportExports');
  const text_63c6b878af2c = translate(
    locale,
    'catalog.billing.commerceModel.shared.aiTextRequests',
  );
  const text_5bc9b434eaf1 = translate(
    locale,
    'catalog.billing.commerceModel.shared.assignmentFileBytes',
  );
  const text_06899237ef70 = translate(
    locale,
    'catalog.billing.commerceModel.shared.noSubscription',
  );
  const text_24a352fc659b = translate(locale, 'catalog.billing.commerceModel.shared.quotaWarning');
  const text_68f93808bd2c = translate(locale, 'catalog.billing.commerceModel.shared.quotaExceeded');
  const text_9a43cbcedd12 = translate(locale, 'catalog.billing.commerceModel.shared.gracePeriod');
  const text_84999279bbdd = translate(
    locale,
    'catalog.billing.commerceModel.shared.scheduledDowngrade',
  );
  const text_4b48621f7c39 = translate(
    locale,
    'catalog.billing.commerceModel.shared.legacyPendingContract',
  );
  const text_5e6ee5eaa1fe = translate(locale, 'catalog.billing.commerceModel.quotaRemaining.label');
  const text_257b66a50f43 = translate(
    locale,
    'catalog.billing.commerceModel.quotaRemaining.labelVariant2',
  );
  const text_2ae205425d42 = translate(locale, 'catalog.billing.commerce.commerce.title');
  const text_ab67aa4d93be = translate(locale, 'catalog.billing.commerce.commerce.titleVariant2');
  const text_6ff6f7651ca5 = translate(locale, 'catalog.billing.commerce.commerce.subtitle');
  const text_7341b0ece9cc = translate(locale, 'catalog.billing.commerce.commerce.subtitleVariant2');
  const text_d86b9666ec8d = translate(locale, 'catalog.billing.commerce.commerce.label');
  const text_f596b5c9d314 = translate(locale, 'catalog.billing.commerce.commerce.heading');
  const text_7ed97f2495a5 = translate(locale, 'catalog.billing.commerce.commerce.labelVariant2');
  const text_7168a3799fbf = translate(locale, 'catalog.billing.commerce.commerce.labelVariant3');
  const text_c71eb9b208c8 = translate(locale, 'catalog.billing.commerce.commerce.labelVariant4');
  const text_a92c3461295f = translate(locale, 'catalog.billing.commerce.commerce.labelVariant5');
  const text_82752778baed = translate(locale, 'catalog.billing.commerce.commerce.labelVariant6');
  const text_8731cd667f6e = translate(locale, 'catalog.billing.commerce.commerce.description');
  const text_86a2d2d4def4 = translate(locale, 'catalog.billing.commerce.commerce.headingVariant2');
  const text_9abd6e4940e3 = translate(locale, 'catalog.billing.commerce.commerce.labelVariant7');
  const text_2f1247d5894e = translate(
    locale,
    'catalog.billing.commerce.commerce.descriptionVariant2',
  );
  const text_e2229ea0cb31 = translate(
    locale,
    'catalog.billing.commerce.commerce.descriptionVariant3',
  );
  const text_5de725f5f494 = translate(
    locale,
    'catalog.billing.commerce.commerce.descriptionVariant4',
  );
  const text_dc39ddb24c12 = translate(
    locale,
    'catalog.billing.commerce.commerce.descriptionVariant5',
  );
  const text_16d1d8fb88d8 = translate(locale, 'catalog.billing.commerce.commerce.headingVariant3');
  const text_13877f13269f = translate(locale, 'catalog.billing.commerce.commerce.titleVariant3');
  const text_d9772fd00176 = translate(locale, 'catalog.billing.commerce.commerce.fieldLabel');
  const text_c47e8cf0803f = translate(locale, 'catalog.billing.commerce.commerce.option');
  const text_588da4105320 = translate(
    locale,
    'catalog.independent.classManagement.inviteMember.description',
  );
  const text_a1dbc531a2cd = translate(
    locale,
    'catalog.billing.commerce.commerce.fieldLabelVariant2',
  );
  const text_06e54bf7afe6 = translate(locale, 'catalog.billing.commerce.commerce.optionVariant2');
  const text_3225fab3cd96 = translate(locale, 'catalog.billing.commerce.commerce.optionVariant3');
  const text_a5ebe3e6fe5e = translate(locale, 'catalog.billing.commerce.commerce.optionVariant4');
  const text_d2160f8eb18d = translate(locale, 'catalog.billing.commerce.commerce.labelVariant8');
  const text_bae7e088f1e1 = translate(
    locale,
    'catalog.billing.commerce.commerce.descriptionVariant6',
  );
  const text_2b1bf830baea = translate(
    locale,
    'catalog.billing.commerce.commerce.descriptionVariant7',
  );
  const text_9ae95d6b5b73 = translate(
    locale,
    'catalog.billing.commerce.commerce.descriptionVariant8',
  );
  const text_194fed9c2345 = translate(
    locale,
    'catalog.billing.commerce.commerce.descriptionVariant9',
  );
  const text_6ff723ebc69c = translate(locale, 'catalog.billing.commerce.commerce.trigger');
  const text_cdc6409eb6a5 = translate(locale, 'catalog.billing.commerce.commerce.titleVariant4');
  const text_2a70b317c5f5 = translate(
    locale,
    'catalog.billing.commerce.commerce.descriptionVariant10',
  );
  const text_0c2133fae476 = translate(locale, 'catalog.billing.commerce.commerce.confirm');
  const text_4097df6f7123 = translate(
    locale,
    'catalog.billing.commerce.commerce.fieldLabelVariant3',
  );
  const text_bca8396dc77f = translate(locale, 'catalog.billing.commerce.commerce.triggerVariant2');
  const text_b15663c9902c = translate(locale, 'catalog.billing.commerce.commerce.titleVariant5');
  const text_353836470669 = translate(
    locale,
    'catalog.billing.commerce.commerce.descriptionVariant11',
  );
  const text_ed47f8b6e65c = translate(locale, 'catalog.billing.commerce.commerce.headingVariant4');
  const text_2b18443f7114 = translate(
    locale,
    'catalog.billing.commerce.commerce.descriptionVariant12',
  );
  const text_5adab0015a6e = translate(
    locale,
    'catalog.billing.commerce.commerce.descriptionVariant13',
  );
  const text_f22a3f010537 = translate(
    locale,
    'catalog.billing.commerce.commerce.descriptionVariant14',
  );
  const text_efb1be1f18cb = translate(locale, 'catalog.billing.commerce.orders.heading');
  const text_f0452fb92a5a = translate(locale, 'catalog.billing.commerce.orders.label');
  const text_f53c7f5829aa = translate(locale, 'catalog.billing.commerce.orders.title');
  const text_734d018ac4a2 = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.description',
  );
  const text_24bd7a24b162 = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.lesson',
  );
  const text_b9bdf50e5da3 = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.assignment',
  );
  const text_206d5b48e297 = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.exam',
  );
  const text_69450aad3cb7 = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.session',
  );
  const text_2b89c5e7c77c = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.ariaLabel',
  );
  const text_dbc69e9ad1f5 = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.scheduled',
  );
  const text_e8d6542230fa = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.rescheduled',
  );
  const text_2c7adbf2d789 = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.cancelled',
  );
  const text_fb55e9f21f27 = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.completed',
  );
  const text_51f78cd291fd = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.label',
  );
  const text_2b26e703adf2 = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.labelVariant2',
  );
  const text_8ea5a5c720cd = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.labelVariant3',
  );
  const text_5cff509ed1c9 = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.labelVariant4',
  );
  const text_ea1fc651da61 = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.labelVariant5',
  );
  const text_15f8a8202db0 = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.labelVariant6',
  );
  const text_9097c960cf50 = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.hint',
  );
  const text_25384e522776 = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.labelVariant7',
  );
  const text_382037f6b1a3 = translate(
    locale,
    'catalog.messages.academicActivity.academicActivity.labelVariant8',
  );
  const text_c69ebbd6ae2f = translate(locale, 'catalog.messages.contacts.save.label');
  const text_759044ca1d2d = translate(locale, 'catalog.messages.contacts.contactsPage.title');
  const text_5fde423d6a3f = translate(locale, 'catalog.messages.contacts.contactsPage.ariaLabel');
  const text_1b9ffc2a9963 = translate(locale, 'catalog.messages.contacts.contactsPage.description');
  const text_dc1e77f52af9 = translate(locale, 'catalog.messages.contacts.contactsPage.label');
  const text_c3641f8544d7 = translate(
    locale,
    'catalog.messages.conversationPages.resolvedConversationPage.description',
  );
  const text_c068733f39cf = translate(
    locale,
    'catalog.messages.contactForm.contactPhoneForm.onSubmit',
  );
  const text_2c54ecc60e86 = translate(
    locale,
    'catalog.messages.contacts.contactsPage.ariaLabelVariant2',
  );
  const text_2a93eb7f06ce = translate(
    locale,
    'catalog.messages.contacts.contactsPage.ariaLabelVariant3',
  );
  const text_8e4123c40ba0 = translate(
    locale,
    'catalog.messages.contacts.contactsPage.titleVariant2',
  );
  const text_514b1fbad09d = translate(
    locale,
    'catalog.messages.contacts.contactsPage.descriptionVariant2',
  );
  const text_8d1b81ec1aa1 = translate(
    locale,
    'catalog.messages.contacts.contactsPage.titleVariant3',
  );
  const text_9620a4294e2d = translate(
    locale,
    'catalog.messages.contacts.contactsPage.titleVariant4',
  );
  const text_17f6af62f546 = translate(
    locale,
    'catalog.messages.contacts.contactsPage.descriptionVariant3',
  );
  const text_dae5c09caaa2 = translate(
    locale,
    'catalog.messages.contacts.contactsPage.descriptionVariant4',
  );
  const text_99c891fdab48 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.label',
  );
  const text_8cfe257aece4 = translate(
    locale,
    'catalog.messages.contacts.contactsPage.labelVariant2',
  );
  const text_a7009e9019ab = translate(
    locale,
    'catalog.messages.contacts.contactsPage.ariaLabelVariant4',
  );
  const text_2714496eef16 = translate(
    locale,
    'catalog.messages.contacts.contactsPage.labelVariant3',
  );
  const text_a0b6f49670b9 = translate(
    locale,
    'catalog.messages.contacts.contactsPage.ariaLabelVariant5',
  );
  const text_aa46bc41d37e = translate(locale, 'catalog.messages.contacts.contactActions.ariaLabel');
  const text_dae770ce3334 = translate(
    locale,
    'catalog.messages.contacts.contactsPage.triggerLabel',
  );
  const text_796ebc9a8741 = translate(
    locale,
    'catalog.messages.contacts.contactActions.fieldLabel',
  );
  const text_c4749ec2c895 = translate(
    locale,
    'catalog.messages.contacts.contactActions.fieldLabelVariant2',
  );
  const text_b5ef00b1806f = translate(locale, 'catalog.messages.contacts.contactActions.label');
  const text_b7d4e6239152 = translate(
    locale,
    'catalog.messages.contacts.contactActions.labelVariant2',
  );
  const text_d5499ef00124 = translate(
    locale,
    'catalog.messages.contacts.contactActions.description',
  );
  const text_b41fe8563d7d = translate(
    locale,
    'catalog.messages.contacts.contactActions.labelVariant3',
  );
  const text_539f52498828 = translate(
    locale,
    'catalog.messages.contacts.contactActions.labelVariant4',
  );
  const text_24417444e3d1 = translate(
    locale,
    'catalog.messages.contacts.contactActions.labelVariant5',
  );
  const text_1e0263ee04dd = translate(
    locale,
    'catalog.messages.conversationActions.conversationActions.ariaLabel',
  );
  const text_3a3510c0ba99 = translate(locale, 'catalog.account.scene.v5Scene.ariaLabel');
  const text_563cba00d087 = translate(
    locale,
    'catalog.messages.conversationActions.conversationActions.label',
  );
  const text_ad01ea1c94b6 = translate(
    locale,
    'catalog.messages.conversationActions.conversationActions.labelVariant2',
  );
  const text_fadd8b25529b = translate(
    locale,
    'catalog.messages.conversationControls.unavailableSetting.description',
  );
  const text_db8eb8579dae = translate(
    locale,
    'catalog.messages.conversationControls.muteAction.action',
  );
  const text_16be3d3db4fc = translate(
    locale,
    'catalog.messages.conversationControls.muteAction.actionVariant2',
  );
  const text_102f79b3f87c = translate(
    locale,
    'catalog.messages.conversationPages.conversationMedia.label',
  );
  const navigation_settings = translate(locale, 'catalog.controls.navigationSettings');
  const text_9f3597ff2f66 = translate(
    locale,
    'catalog.messages.conversationPages.resolvedConversationPage.descriptionVariant2',
  );
  const text_8f421b73047d = translate(
    locale,
    'catalog.messages.conversationPages.resolvedConversationPage.descriptionVariant3',
  );
  const text_a5fc55f1f6ee = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.text',
  );
  const text_12512b4e3543 = translate(
    locale,
    'catalog.messages.conversationPages.resolvedConversationPage.title',
  );
  const text_7f018872aab1 = translate(
    locale,
    'catalog.messages.conversationPages.managedInfo.label',
  );
  const text_cc139334bedd = translate(
    locale,
    'catalog.messages.conversationPages.resolvedConversationPage.info',
  );
  const text_52d7d84bf065 = translate(
    locale,
    'catalog.messages.conversationPages.resolvedConversationPage.infoVariant2',
  );
  const text_4d3401e58f25 = translate(
    locale,
    'catalog.messages.conversationPages.managedInfo.description',
  );
  const text_1b68cebe6d65 = translate(
    locale,
    'catalog.messages.conversationPages.managedInfo.labelVariant2',
  );
  const text_b9eed0dd74cd = translate(
    locale,
    'catalog.messages.conversationPages.managedInfo.labelVariant3',
  );
  const text_526e310df41f = translate(
    locale,
    'catalog.messages.conversationPages.managedInfo.labelVariant4',
  );
  const text_e205d3a7a33e = translate(
    locale,
    'catalog.messages.conversationPages.managedInfo.labelVariant5',
  );
  const text_88712bbe9ebc = translate(
    locale,
    'catalog.messages.conversationPages.managedInfo.labelVariant6',
  );
  const text_c693180e811e = translate(
    locale,
    'catalog.messages.conversationPages.managedInfo.labelVariant7',
  );
  const text_747182bc8309 = translate(
    locale,
    'catalog.messages.conversationPages.managedInfo.labelVariant8',
  );
  const text_a5f9af4e336a = translate(
    locale,
    'catalog.messages.conversationPages.managedInfo.title',
  );
  const text_0b9e68551045 = translate(
    locale,
    'catalog.messages.conversationPages.managedInfo.titleVariant2',
  );
  const text_c72d0ff183f6 = translate(
    locale,
    'catalog.messages.conversationPages.managedInfo.titleVariant3',
  );
  const text_01793b42b2ba = translate(
    locale,
    'catalog.messages.conversationPages.managedInfo.descriptionVariant2',
  );
  const text_9299c9dc14c6 = translate(
    locale,
    'catalog.messages.conversationItem.conversationItem.title',
  );
  const text_c71a9ac02f77 = translate(
    locale,
    'catalog.messages.conversationPages.managedInfo.trigger',
  );
  const text_25e26909e1ab = translate(
    locale,
    'catalog.messages.conversationItem.conversationItem.label',
  );
  const text_2b09c8612d26 = translate(
    locale,
    'catalog.messages.conversationItem.conversationItem.description',
  );
  const text_76c4dcda8d25 = translate(
    locale,
    'catalog.messages.conversationPages.managementRows.ariaLabel',
  );
  const text_93241310d77c = translate(
    locale,
    'catalog.messages.conversationPages.managementRows.titleVariant2',
  );
  const text_4e95f3ce6edd = translate(
    locale,
    'catalog.messages.conversationPages.managementRows.value',
  );
  const text_7d6bf52fbd3e = translate(
    locale,
    'catalog.messages.conversationPages.managementRows.titleVariant3',
  );
  const text_30b5f221253e = translate(
    locale,
    'catalog.messages.conversationPages.managementRows.description',
  );
  const text_10c263e49b58 = translate(
    locale,
    'catalog.messages.conversationPages.managementRows.titleVariant4',
  );
  const text_6e0960982174 = translate(
    locale,
    'catalog.messages.conversationPages.managementRows.titleVariant5',
  );
  const text_659615a7e539 = translate(
    locale,
    'catalog.messages.conversationPages.managementRows.descriptionVariant2',
  );
  const text_b2c00b4bfc07 = translate(
    locale,
    'catalog.messages.conversationPages.managementRows.titleVariant6',
  );
  const text_53c8f001930c = translate(
    locale,
    'catalog.messages.conversationPages.managementRows.descriptionVariant3',
  );
  const text_7ac728600e49 = translate(
    locale,
    'catalog.messages.conversationPages.managementRows.titleVariant7',
  );
  const text_ab5201540315 = translate(
    locale,
    'catalog.messages.conversationPages.managementRows.titleVariant8',
  );
  const text_7d03f42270a4 = translate(
    locale,
    'catalog.messages.conversationPages.managementRows.descriptionVariant4',
  );
  const text_6347d5e56150 = translate(locale, 'catalog.account.shell.personalShellContent.members');
  const text_fe9630da3708 = translate(
    locale,
    'catalog.messages.conversationPages.conversationMembers.description',
  );
  const text_568c1cd99f89 = translate(
    locale,
    'catalog.messages.conversationPages.conversationMembers.descriptionVariant2',
  );
  const text_2c34dd61a34f = translate(
    locale,
    'catalog.messages.conversationPages.conversationMembers.title',
  );
  const text_88e65319d694 = translate(
    locale,
    'catalog.messages.conversationPages.conversationMembers.label',
  );
  const text_12ca1a58c6ca = translate(
    locale,
    'catalog.messages.conversationPages.conversationMembers.labelVariant2',
  );
  const text_8b5bf435319d = translate(locale, 'catalog.account.shell.personalShellContent.media');
  const text_745ae2a160df = translate(
    locale,
    'catalog.messages.conversationPages.conversationMedia.ariaLabel',
  );
  const text_85a801ba9df1 = translate(
    locale,
    'catalog.messages.conversationPages.conversationMedia.option',
  );
  const text_972d6b378a7b = translate(
    locale,
    'catalog.messages.conversationPages.conversationMedia.optionVariant2',
  );
  const text_8a1583a102ac = translate(
    locale,
    'catalog.messages.conversationPages.conversationMedia.optionVariant3',
  );
  const text_d099cfd756e0 = translate(
    locale,
    'catalog.messages.conversationPages.conversationMedia.optionVariant4',
  );
  const text_648cc23ae875 = translate(
    locale,
    'catalog.messages.conversationPages.conversationMedia.title',
  );
  const text_12e9b2eceeab = translate(
    locale,
    'catalog.messages.conversationPages.conversationMedia.labelVariant2',
  );
  const text_8d780fc7d678 = translate(
    locale,
    'catalog.messages.conversationPages.conversationSettings.description',
  );
  const text_6d85705a8779 = translate(
    locale,
    'catalog.messages.conversationPages.conversationSettings.label',
  );
  const text_cb504fe8648a = translate(
    locale,
    'catalog.messages.conversationPages.conversationSettings.hint',
  );
  const text_6d2331f083cb = translate(
    locale,
    'catalog.messages.conversationPages.conversationSettings.hintVariant2',
  );
  const text_364d7031b847 = translate(
    locale,
    'catalog.messages.conversationPages.conversationSettings.hintVariant3',
  );
  const text_b0faa1b686ee = translate(
    locale,
    'catalog.messages.conversationPages.conversationSettings.hintVariant4',
  );
  const text_0f50f4779d8f = translate(
    locale,
    'catalog.messages.conversationPages.conversationSettings.labelVariant2',
  );
  const text_5a085de59e41 = translate(
    locale,
    'catalog.messages.conversationPages.conversationSettings.descriptionVariant2',
  );
  const text_077b680f5a66 = translate(
    locale,
    'catalog.messages.conversationPages.conversationSettings.title',
  );
  const text_360204aefeab = translate(
    locale,
    'catalog.messages.conversationPages.conversationSettings.trigger',
  );
  const text_6b8cef37f4f4 = translate(
    locale,
    'catalog.messages.conversationPages.conversationSettings.descriptionVariant3',
  );
  const text_b2764e825c30 = translate(
    locale,
    'catalog.messages.conversationPages.conversationSettings.descriptionVariant4',
  );
  const text_863dece374bf = translate(
    locale,
    'catalog.messages.conversationItem.conversationItem.titleVariant2',
  );
  const text_5c846bae22ae = translate(
    locale,
    'catalog.messages.conversationItem.conversationItem.labelVariant2',
  );
  const text_7961f47c1630 = translate(
    locale,
    'catalog.messages.conversationItem.conversationItem.labelVariant3',
  );
  const text_dc67b660687e = translate(
    locale,
    'catalog.messages.conversationItem.conversationItem.descriptionVariant2',
  );
  const text_38ec5214a232 = translate(
    locale,
    'catalog.messages.conversationPages.permissionCatalog.label',
  );
  const text_4ccd6c829701 = translate(
    locale,
    'catalog.messages.conversationPages.permissionCatalog.labelVariant2',
  );
  const text_a84fa232d06f = translate(
    locale,
    'catalog.messages.conversationPages.permissionCatalog.description',
  );
  const text_b85242f37ccd = translate(
    locale,
    'catalog.messages.conversationPhoto.conversationPhotoEditor.alt',
  );
  const text_143aeaee6b15 = translate(
    locale,
    'catalog.messages.conversationPhoto.conversationPhotoEditor.fieldLabel',
  );
  const text_a7480130fc2b = translate(
    locale,
    'catalog.messages.conversationPhoto.conversationPhotoEditor.ariaLabel',
  );
  const text_5113d0e0e0e8 = translate(
    locale,
    'catalog.messages.conversationPhoto.conversationPhotoEditor.onChange',
  );
  const text_56ec52fa6f01 = translate(
    locale,
    'catalog.messages.conversationPhoto.conversationPhotoEditor.label',
  );
  const text_13f81bac7421 = translate(
    locale,
    'catalog.messages.conversationPhoto.conversationPhotoEditor.labelVariant2',
  );
  const text_51cb4266ea57 = translate(
    locale,
    'catalog.messages.conversationPhoto.conversationPhotoEditor.labelVariant3',
  );
  const text_4712ca2231df = translate(
    locale,
    'catalog.messages.conversationPhoto.conversationPhotoEditor.labelVariant4',
  );
  const text_b2f86f358502 = translate(
    locale,
    'catalog.messages.conversationPhoto.conversationPhotoEditor.title',
  );
  const text_72726ca1cd49 = translate(
    locale,
    'catalog.messages.conversationPhoto.conversationPhotoEditor.description',
  );
  const text_578786ff448b = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.displayName',
  );
  const text_6a022c87a2bf = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.ariaLabel',
  );
  const text_c8d071ed9a9d = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant2',
  );
  const text_25d5b2def6af = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant3',
  );
  const text_7298890ac877 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant4',
  );
  const text_d27b9667efd9 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.ariaLabelVariant2',
  );
  const text_14411b1e6c7b = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant5',
  );
  const text_4ca85a23d967 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.ariaLabelVariant3',
  );
  const text_f8b315b8d51e = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.description',
  );
  const text_95aa33dd2c6c = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.descriptionVariant2',
  );
  const text_ea3d101400ed = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant6',
  );
  const text_9a8e4bfdd18e = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.descriptionVariant3',
  );
  const text_105c4ade8a0f = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.textVariant2',
  );
  const text_03049af97fa6 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.textVariant3',
  );
  const text_dc81ca4bc376 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.textVariant4',
  );
  const text_b769871263a6 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.textVariant5',
  );
  const text_d1260a2bc5bc = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.meta',
  );
  const text_bb4316d764c2 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.ariaLabelVariant4',
  );
  const text_53bf8bd91a86 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.ariaLabelVariant5',
  );
  const text_1ec80fd5a1e8 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.hint',
  );
  const text_c46b279861d2 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant7',
  );
  const text_bdf647a61e01 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant8',
  );
  const text_fbe57107fa7a = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant9',
  );
  const text_13071319d8cf = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.title',
  );
  const text_707149982ab3 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.descriptionVariant4',
  );
  const text_984e98b25e78 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant10',
  );
  const text_917b9bf81a8b = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant11',
  );
  const text_41c9d368bbac = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.action',
  );
  const text_ee786ae11865 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant12',
  );
  const text_0ac3a64e7697 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.actionVariant2',
  );
  const text_690c0f7da867 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant13',
  );
  const text_a6340bbd29bf = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant14',
  );
  const text_1ca12aac9cb5 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.hintVariant2',
  );
  const text_a50a7cb6d955 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.hintVariant3',
  );
  const text_9b48d3d38fcb = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.hintVariant4',
  );
  const text_9a9aac0aea02 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.ariaLabelVariant6',
  );
  const text_8b2fcc6817d9 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.ariaLabelVariant7',
  );
  const text_5be55bdb4435 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.placeholder',
  );
  const text_51dd685556b8 = translate(
    locale,
    'catalog.messages.contacts.contactsPage.labelVariant4',
  );
  const text_afacfaf1253c = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.descriptionVariant5',
  );
  const text_ab3c684df5df = translate(
    locale,
    'catalog.account.notificationDevices.notificationDevice.contextTitle',
  );
  const text_841155a2a14a = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant15',
  );
  const text_1c83101a8251 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant16',
  );
  const text_c013d6520838 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant17',
  );
  const text_d2e8c7886801 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant18',
  );
  const text_5749a86140fa = translate(locale, 'catalog.controls.states.shared.notRecorded');
  const text_18e4bfbdd46c = translate(
    locale,
    'catalog.messages.conversationRoom.creationReceipt.ariaLabel',
  );
  const text_5d9847e7a6c5 = translate(
    locale,
    'catalog.messages.conversationRoom.creationReceipt.description',
  );
  const text_5ab557da3fac = translate(
    locale,
    'catalog.messages.conversationRoom.creationReceipt.hint',
  );
  const text_e7ac0786668e = translate(
    locale,
    'catalog.messages.conversationRoom.creationReceipt.hintVariant2',
  );
  const text_f08f6d214f82 = translate(
    locale,
    'catalog.messages.conversationRoom.creationReceipt.descriptionVariant2',
  );
  const text_dc08253feac0 = translate(
    locale,
    'catalog.messages.conversationRoom.creationReceipt.descriptionVariant3',
  );
  const text_259d82026478 = translate(
    locale,
    'catalog.messages.conversationRoom.creationReceipt.descriptionVariant4',
  );
  const text_07379c3f080e = translate(locale, 'catalog.messages.create.createConversation.label');
  const text_f00bc0f210dc = translate(
    locale,
    'catalog.messages.create.createConversation.labelVariant2',
  );
  const text_f43b73d65e75 = translate(
    locale,
    'catalog.messages.create.createConversation.labelVariant3',
  );
  const text_3bd2ff842bd4 = translate(locale, 'catalog.messages.create.createConversation.title');
  const text_e0318aee0f47 = translate(
    locale,
    'catalog.messages.create.createConversation.labelVariant4',
  );
  const text_0e1567f71aa6 = translate(
    locale,
    'catalog.messages.create.createConversation.labelVariant5',
  );
  const text_e282736ca3cc = translate(
    locale,
    'catalog.messages.create.createConversation.labelVariant6',
  );
  const text_398ac1b17cdd = translate(locale, 'catalog.messages.create.createConversation.option');
  const text_20acc600bc80 = translate(
    locale,
    'catalog.messages.create.createConversation.description',
  );
  const text_d30d3aa840fa = translate(
    locale,
    'catalog.messages.create.createConversation.labelVariant7',
  );
  const text_99f51b9ca3db = translate(locale, 'catalog.messages.create.createConversation.menu');
  const text_079e2f4cd4d2 = translate(
    locale,
    'catalog.messages.create.createConversation.menuVariant2',
  );
  const text_4339e868ff4c = translate(
    locale,
    'catalog.messages.create.createConversation.menuVariant3',
  );
  const text_d6aa12d559e9 = translate(
    locale,
    'catalog.messages.create.createConversation.menuVariant4',
  );
  const text_b462d2f2ea47 = translate(
    locale,
    'catalog.messages.create.createConversation.titleVariant2',
  );
  const text_78c43fe4c4d4 = translate(
    locale,
    'catalog.messages.create.createConversation.ariaLabel',
  );
  const text_671a1dcda1c2 = translate(
    locale,
    'catalog.messages.create.createConversation.placeholder',
  );
  const text_903259a26e2b = translate(
    locale,
    'catalog.messages.create.createConversation.menuVariant5',
  );
  const text_185fb1725ae8 = translate(
    locale,
    'catalog.messages.create.createConversation.titleVariant3',
  );
  const text_93792447ba47 = translate(
    locale,
    'catalog.messages.create.createConversation.descriptionVariant2',
  );
  const text_ca7549e86e0e = translate(
    locale,
    'catalog.messages.create.createConversation.descriptionVariant3',
  );
  const text_6f96c570c24b = translate(locale, 'catalog.messages.create.createConversation.actions');
  const text_9c8e4fa37d9f = translate(
    locale,
    'catalog.messages.create.createConversation.actionsVariant2',
  );
  const text_67f771b12e76 = translate(
    locale,
    'catalog.messages.create.createConversation.actionsVariant3',
  );
  const text_33698387f1a0 = translate(
    locale,
    'catalog.messages.directory.resolvePersonInput.label',
  );
  const text_ed1379baea73 = translate(
    locale,
    'catalog.messages.directory.resolvePersonInput.labelVariant2',
  );
  const text_db54be8c6231 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.title',
  );
  const text_52fb3fc1116c = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.label',
  );
  const text_c82f98b3969b = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.heading',
  );
  const text_fbb4e2588109 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.ariaLabel',
  );
  const text_d5019c056b53 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.onClick',
  );
  const text_83a9db1ceb63 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.onClickVariant2',
  );
  const text_3b907474a390 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.labelVariant2',
  );
  const text_069812fe4aca = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.onClickVariant3',
  );
  const text_664cd187c8b4 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.onClickVariant4',
  );
  const text_075b83ebe614 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.labelVariant3',
  );
  const text_a0cb26a781b7 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.description',
  );
  const text_5317ef2d15be = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.descriptionVariant2',
  );
  const text_01ecef85ebd9 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.labelVariant4',
  );
  const text_7f81e6534834 = translate(locale, 'catalog.messages.inviteLinks.shared.expired');
  const text_4d36dcae4aa5 = translate(locale, 'catalog.messages.inviteLinks.shared.exhausted');
  const text_8828599b0d27 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.titleVariant2',
  );
  const text_db1beec49bc6 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.titleVariant3',
  );
  const text_3f33c72118c4 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.titleVariant4',
  );
  const text_e1fd59fc4069 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.trigger',
  );
  const text_003b1c0a04e4 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.descriptionVariant3',
  );
  const text_8009dd2a1225 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.titleVariant5',
  );
  const text_28d94a2716a9 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.labelVariant5',
  );
  const text_a381bb5c90e2 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.labelVariant6',
  );
  const text_5db8879fe0d3 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.descriptionVariant4',
  );
  const text_6b7a414cc01b = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.labelVariant7',
  );
  const text_8ea79cd585d1 = translate(
    locale,
    'catalog.messages.inviteLinks.conversationInviteLinks.labelVariant8',
  );
  const text_2abca77097a6 = translate(
    locale,
    'catalog.messages.inviteLinks.joinRequests.labelVariant2',
  );
  const text_e81c80fd6d5f = translate(locale, 'catalog.messages.inviteLinks.requestLabel.label');
  const text_cc522e594117 = translate(locale, 'catalog.messages.inviteLinks.joinRequests.footer');
  const text_c356dfccba3c = translate(
    locale,
    'catalog.messages.inviteLinks.joinRequests.description',
  );
  const text_5e52f10bb784 = translate(locale, 'catalog.messages.inviteLinks.joinRequests.title');
  const text_320b8978731f = translate(
    locale,
    'catalog.messages.inviteLinks.joinRequests.labelVariant3',
  );
  const text_0d27a1d50d56 = translate(
    locale,
    'catalog.messages.inviteLinks.joinRequests.labelVariant4',
  );
  const text_769f4b226ba8 = translate(locale, 'catalog.messages.join.joinConversation.title');
  const text_7eb3656e5a7f = translate(locale, 'catalog.messages.join.joinConversation.heading');
  const text_359af05980d7 = translate(locale, 'catalog.messages.join.joinConversation.description');
  const text_69e404d12a5d = translate(
    locale,
    'catalog.messages.join.joinConversation.headingVariant2',
  );
  const text_e22edc26122a = translate(
    locale,
    'catalog.messages.join.joinConversation.descriptionVariant2',
  );
  const text_0f4cdfe13480 = translate(
    locale,
    'catalog.messages.join.joinConversation.headingVariant3',
  );
  const text_b1e513632610 = translate(
    locale,
    'catalog.messages.join.joinConversation.headingVariant4',
  );
  const text_f0e20f906599 = translate(locale, 'catalog.messages.join.joinConversation.label');
  const text_1be42c39e984 = translate(locale, 'catalog.messages.join.joinConversation.fieldLabel');
  const text_2f53ed20dec0 = translate(
    locale,
    'catalog.messages.join.joinConversation.descriptionVariant3',
  );
  const text_ab3d1db5c4aa = translate(
    locale,
    'catalog.messages.join.joinConversation.labelVariant2',
  );
  const text_db45e600c458 = translate(
    locale,
    'catalog.messages.management.conversationInfoEditor.title',
  );
  const text_692d5f61506b = translate(
    locale,
    'catalog.messages.conversationPages.resolvedConversationPage.edit',
  );
  const text_b3fb229e6d10 = translate(
    locale,
    'catalog.messages.conversationPages.resolvedConversationPage.editVariant2',
  );
  const text_a143258455bb = translate(
    locale,
    'catalog.messages.management.conversationInfoEditor.description',
  );
  const text_cb06ae591439 = translate(
    locale,
    'catalog.messages.management.conversationInfoEditor.descriptionVariant2',
  );
  const text_acbe68adf3ef = translate(
    locale,
    'catalog.messages.management.conversationInfoEditor.titleVariant2',
  );
  const text_aae95f355460 = translate(
    locale,
    'catalog.messages.management.conversationInfoEditor.trigger',
  );
  const text_186123082d3d = translate(
    locale,
    'catalog.messages.management.conversationInfoEditor.descriptionVariant3',
  );
  const text_197e7ea6aea8 = translate(
    locale,
    'catalog.messages.management.conversationInfoEditor.descriptionVariant4',
  );
  const text_1ac1bbc54827 = translate(
    locale,
    'catalog.messages.management.addConversationMember.description',
  );
  const text_a6c3837b1064 = translate(
    locale,
    'catalog.messages.management.addConversationMember.ariaLabel',
  );
  const text_d14da946f17b = translate(
    locale,
    'catalog.messages.management.addConversationMember.placeholder',
  );
  const text_fc5b13da691b = translate(
    locale,
    'catalog.messages.management.addConversationMember.title',
  );
  const text_eb33997cc70e = translate(
    locale,
    'catalog.messages.management.memberManagement.description',
  );
  const text_9d2a510784b3 = translate(locale, 'catalog.messages.management.memberManagement.label');
  const text_8c33d1a8641b = translate(
    locale,
    'catalog.messages.management.memberManagement.labelVariant2',
  );
  const text_464460abd037 = translate(
    locale,
    'catalog.messages.management.memberManagement.labelVariant3',
  );
  const text_6b845561eedd = translate(
    locale,
    'catalog.messages.management.memberManagement.descriptionVariant2',
  );
  const text_a849795e6bcd = translate(
    locale,
    'catalog.messages.management.memberManagement.descriptionVariant3',
  );
  const text_12513980880d = translate(
    locale,
    'catalog.messages.management.memberManagement.descriptionVariant4',
  );
  const text_21cd4c9cfde3 = translate(
    locale,
    'catalog.messages.management.memberManagement.labelVariant4',
  );
  const text_4f65338b34d1 = translate(locale, 'catalog.messages.mediaModel.formatFileSize.label');
  const text_0429192e427e = translate(
    locale,
    'catalog.messages.mediaModel.formatFileSize.labelVariant2',
  );
  const text_41b6f21037c8 = translate(
    locale,
    'catalog.messages.mediaModel.formatFileSize.labelVariant3',
  );
  const text_c9d95977a264 = translate(locale, 'catalog.messages.conversationItem.command.label');
  const text_a489ae36a167 = translate(locale, 'catalog.messages.media.transferMeter.label');
  const text_89f52370cb8d = translate(locale, 'catalog.messages.media.readMessagingReview.label');
  const text_417503843545 = translate(locale, 'catalog.messages.media.submit.label');
  const text_facb92f52d74 = translate(locale, 'catalog.messages.media.submit.labelVariant2');
  const text_fbc1848b434f = translate(locale, 'catalog.messages.media.submit.labelVariant3');
  const text_01eac8227680 = translate(locale, 'catalog.messages.media.attachmentPicker.ariaLabel');
  const text_00cd0fea581c = translate(locale, 'catalog.messages.media.attachmentPicker.label');
  const text_4cab0b40565e = translate(
    locale,
    'catalog.messages.media.attachmentPicker.labelVariant2',
  );
  const text_9974dd3a9f4a = translate(
    locale,
    'catalog.messages.media.attachmentPicker.labelVariant3',
  );
  const text_15e11a432ae3 = translate(
    locale,
    'catalog.messages.media.attachmentPicker.ariaLabelVariant2',
  );
  const text_02cc50e960a7 = translate(
    locale,
    'catalog.messages.media.attachmentPicker.ariaLabelVariant3',
  );
  const text_4314e718c6d3 = translate(locale, 'catalog.messages.media.attachmentPicker.title');
  const text_43428a0f7e51 = translate(
    locale,
    'catalog.messages.media.attachmentPicker.description',
  );
  const text_066f81d641f6 = translate(
    locale,
    'catalog.messages.media.messageMediaReview.description',
  );
  const text_c16dbde9ad0a = translate(
    locale,
    'catalog.messages.media.attachmentPicker.labelVariant4',
  );
  const text_69791a3b81bf = translate(
    locale,
    'catalog.messages.media.attachmentPicker.labelVariant5',
  );
  const text_e14b064baee8 = translate(
    locale,
    'catalog.messages.media.attachmentPicker.labelVariant6',
  );
  const text_6f5fc5cfc9f9 = translate(
    locale,
    'catalog.messages.media.attachmentPicker.ariaLabelVariant4',
  );
  const text_eaca3b73fa59 = translate(locale, 'catalog.messages.media.attachmentPicker.fieldLabel');
  const text_9c09cbe3bb04 = translate(
    locale,
    'catalog.messages.media.attachmentPicker.placeholder',
  );
  const text_a72404308ae9 = translate(
    locale,
    'catalog.messages.media.attachmentPicker.labelVariant7',
  );
  const text_fe8b0330df51 = translate(
    locale,
    'catalog.messages.media.attachmentPicker.labelVariant8',
  );
  const text_e735f9d9a2a5 = translate(
    locale,
    'catalog.messages.media.attachmentPicker.labelVariant9',
  );
  const text_2096f4c8f035 = translate(
    locale,
    'catalog.messages.media.attachmentPicker.labelVariant10',
  );
  const text_85983403b43f = translate(
    locale,
    'catalog.messages.media.attachmentPicker.labelVariant11',
  );
  const text_46b99be686ec = translate(
    locale,
    'catalog.messages.media.attachmentPicker.labelVariant12',
  );
  const text_876c53967879 = translate(locale, 'catalog.messages.media.load.label');
  const text_d7a06d9eaca7 = translate(locale, 'catalog.messages.media.messageAttachment.ariaLabel');
  const text_6e159b54bc47 = translate(
    locale,
    'catalog.messages.media.messageAttachment.ariaLabelVariant2',
  );
  const text_5f11ce92fa61 = translate(locale, 'catalog.messages.media.messageAttachment.hint');
  const text_5aea7c460498 = translate(
    locale,
    'catalog.messages.media.messageAttachment.ariaLabelVariant3',
  );
  const text_1e229eb338a6 = translate(
    locale,
    'catalog.messages.media.messageAttachment.ariaLabelVariant4',
  );
  const text_3ebc8cefd354 = translate(locale, 'catalog.messages.media.messageAttachment.label');
  const text_9280b653c7c3 = translate(locale, 'catalog.messages.messageActions.shared.harassment');
  const text_e1f0ba14c9c6 = translate(locale, 'catalog.messages.messageActions.shared.threat');
  const text_837fdf021d1d = translate(
    locale,
    'catalog.messages.messageActions.shared.inappropriateContent',
  );
  const text_b83773f3ef15 = translate(
    locale,
    'catalog.messages.messageActions.shared.impersonation',
  );
  const text_b30be26c1372 = translate(locale, 'catalog.messages.messageActions.shared.other');
  const text_cd7b36e86428 = translate(
    locale,
    'catalog.messages.messageActions.shared.childSafetyConcern',
  );
  const text_2b243f115b4a = translate(locale, 'catalog.messages.messageActions.submit.label');
  const text_d73b0f4df8b9 = translate(
    locale,
    'catalog.messages.messageActions.submit.labelVariant2',
  );
  const text_1c7ed14dc0af = translate(
    locale,
    'catalog.messages.messageActions.submit.labelVariant3',
  );
  const text_984f13cff775 = translate(
    locale,
    'catalog.messages.messageActions.messageActions.title',
  );
  const text_479a5da6e735 = translate(
    locale,
    'catalog.messages.messageActions.messageActions.titleVariant2',
  );
  const text_5ed5cb08fd4e = translate(
    locale,
    'catalog.messages.messageActions.messageActions.titleVariant3',
  );
  const text_8f3a096dfb87 = translate(
    locale,
    'catalog.messages.messageActions.messageActions.description',
  );
  const text_e6db423fe932 = translate(
    locale,
    'catalog.messages.messageActions.messageActions.descriptionVariant2',
  );
  const text_88d42df1139e = translate(
    locale,
    'catalog.messages.messageActions.messageActions.fieldLabel',
  );
  const text_c082b661ba2e = translate(
    locale,
    'catalog.messages.messageActions.messageActions.titleVariant4',
  );
  const text_4976b074ef45 = translate(
    locale,
    'catalog.messages.messageActions.messageActions.descriptionVariant3',
  );
  const text_82cc69363213 = translate(
    locale,
    'catalog.messages.messageActions.messageActions.descriptionVariant4',
  );
  const text_e96d22a3d2dc = translate(
    locale,
    'catalog.messages.messageActions.messageActions.fieldLabelVariant2',
  );
  const text_bfddea31e17d = translate(
    locale,
    'catalog.messages.messageActions.messageActions.option',
  );
  const text_c0d8a570e7ce = translate(
    locale,
    'catalog.messages.messageActions.messageActions.fieldLabelVariant3',
  );
  const text_743f63e1ea92 = translate(
    locale,
    'catalog.messages.messageActions.messageActions.ariaLabel',
  );
  const text_c83a7d86b4fd = translate(
    locale,
    'catalog.messages.messageActions.messageActions.descriptionVariant5',
  );
  const text_4f7060b4db38 = translate(
    locale,
    'catalog.messages.messageActions.messageActions.labelVariant2',
  );
  const text_f169ae784dd7 = translate(
    locale,
    'catalog.messages.messageActions.messageActions.labelVariant3',
  );
  const text_712d44364071 = translate(
    locale,
    'catalog.messages.messageBubble.messageBubble.ariaLabel',
  );
  const text_78ddf2493e4e = translate(locale, 'catalog.messages.messageBubble.messageBubble.title');
  const text_97a497a7284d = translate(
    locale,
    'catalog.messages.messageBubble.messageBubble.onClick',
  );
  const text_02a2175c0160 = translate(
    locale,
    'catalog.messages.messageBubble.messageBubble.onClickVariant2',
  );
  const text_e75b2f3a2657 = translate(
    locale,
    'catalog.messages.messageBubble.messageBubble.onClickVariant3',
  );
  const text_fcc5b6fed863 = translate(
    locale,
    'catalog.messages.messageBubble.messageBubble.titleVariant2',
  );
  const text_ab182e469ee4 = translate(
    locale,
    'catalog.messages.messageBubble.messageBubble.titleVariant3',
  );
  const text_09d292dded16 = translate(
    locale,
    'catalog.messages.messageBubble.messageBubble.titleVariant4',
  );
  const text_197ebc70e3d9 = translate(locale, 'catalog.messages.messenger.shared.group');
  const text_028b3c5809be = translate(locale, 'catalog.messages.messenger.shared.channel');
  const text_b3e662eb0f81 = translate(locale, 'catalog.messages.messenger.shared.unread');
  const text_332d2faea0e2 = translate(locale, 'catalog.messages.messenger.shared.archived');
  const text_7d24bb2778c3 = translate(locale, 'catalog.messages.messenger.shared.saved');
  const text_bf3af9311de4 = translate(
    locale,
    'catalog.messages.messenger.contextMessenger.ariaLabel',
  );
  const text_feab3764e510 = translate(locale, 'catalog.messages.messenger.contextMessenger.title');
  const text_b5159abdeeb1 = translate(
    locale,
    'catalog.messages.messenger.contextMessenger.ariaLabelVariant2',
  );
  const text_3fb47eb71ac7 = translate(
    locale,
    'catalog.messages.conversationPages.conversationMedia.ariaLabelVariant2',
  );
  const text_6f9bc91900c3 = translate(
    locale,
    'catalog.messages.messenger.contextMessenger.ariaLabelVariant3',
  );
  const text_c8acf4fa9c84 = translate(locale, 'catalog.messages.create.newMessage.title');
  const text_eb844d50a629 = translate(
    locale,
    'catalog.messages.messenger.contextMessenger.description',
  );
  const text_8253c0eeba70 = translate(locale, 'catalog.messages.messenger.contextMessenger.label');
  const text_a300d2d3e7cd = translate(
    locale,
    'catalog.messages.messenger.contextMessenger.ariaLabelVariant4',
  );
  const text_c52d80c47859 = translate(
    locale,
    'catalog.messages.messenger.contextMessenger.ariaLabelVariant5',
  );
  const text_1e8ff49623b1 = translate(
    locale,
    'catalog.messages.messenger.contextMessenger.labelVariant2',
  );
  const text_a4770d022c38 = translate(
    locale,
    'catalog.messages.messenger.contextMessenger.labelVariant3',
  );
  const text_41f38689a3ef = translate(
    locale,
    'catalog.messages.messenger.contextMessenger.labelVariant4',
  );
  const text_7d870c3eb207 = translate(
    locale,
    'catalog.messages.messenger.contextMessenger.labelVariant5',
  );
  const text_3b6b5e0a1c78 = translate(
    locale,
    'catalog.messages.messenger.contextMessenger.labelVariant6',
  );
  const text_ce167312e237 = translate(
    locale,
    'catalog.messages.messenger.contextMessenger.labelVariant7',
  );
  const text_c130dae89f48 = translate(locale, 'catalog.messages.model.visibleReply.label');
  const text_ebe0eef2c257 = translate(locale, 'catalog.messages.model.shared.owner');
  const text_c420e4b83a1f = translate(locale, 'catalog.messages.model.shared.admin');
  const text_171874b82f6c = translate(locale, 'catalog.messages.model.shared.member');
  const text_5fd06a3c4c14 = translate(locale, 'catalog.messages.outbox.shared.error');
  const text_80457c1dd4a2 = translate(locale, 'catalog.messages.outbox.shared.errorVariant2');
  const text_27fa67add2f7 = translate(locale, 'catalog.messages.outbox.shared.errorVariant3');
  const text_7a962146b807 = translate(locale, 'catalog.messages.outbox.openDatabase.label');
  const text_7ea74f37862c = translate(locale, 'catalog.messages.outbox.openDatabase.labelVariant2');
  const text_3a9949fcd7d5 = translate(locale, 'catalog.messages.outbox.transaction.label');
  const text_3393e0c3cb74 = translate(locale, 'catalog.messages.privacy.privacyForm.title');
  const text_a636c65f53a1 = translate(locale, 'catalog.messages.privacy.privacyForm.description');
  const text_49475717c2c3 = translate(locale, 'catalog.messages.privacy.privacyForm.titleVariant2');
  const text_9972b94c18ef = translate(
    locale,
    'catalog.messages.privacy.privacyForm.descriptionVariant2',
  );
  const text_a62bc2f40f0c = translate(locale, 'catalog.messages.privacy.privacyForm.titleVariant3');
  const text_0dfe1563bdb0 = translate(
    locale,
    'catalog.messages.privacy.privacyForm.descriptionVariant3',
  );
  const text_aea007437dcd = translate(locale, 'catalog.messages.privacy.shared.label');
  const text_ff36750eb49e = translate(locale, 'catalog.messages.privacy.shared.labelVariant2');
  const text_77fdd18e61ea = translate(locale, 'catalog.messages.privacy.shared.labelVariant3');
  const text_d081756dcca9 = translate(locale, 'catalog.messages.privacy.shared.labelVariant4');
  const text_13d5a41bae50 = translate(locale, 'catalog.messages.privacy.shared.labelVariant5');
  const text_f69bd374c9b5 = translate(locale, 'catalog.messages.privacy.shared.labelVariant6');
  const text_b0806e32d30f = translate(
    locale,
    'catalog.messages.privacy.privacyForm.descriptionVariant4',
  );
  const text_1d615f338733 = translate(
    locale,
    'catalog.account.notificationSettings.preferenceForm.label',
  );
  const text_e00522c63330 = translate(locale, 'catalog.messages.privacy.privacyForm.onClick');
  const text_8fa2b3ccd332 = translate(locale, 'catalog.messages.privacy.blockedPeople.title');
  const text_92d06ba85662 = translate(locale, 'catalog.messages.privacy.blockedPeople.description');
  const text_0de00f83cacf = translate(
    locale,
    'catalog.messages.conversationPages.resolvedConversationPage.topics',
  );
  const text_05a7e9536fa3 = translate(
    locale,
    'catalog.messages.topics.conversationTopics.fieldLabel',
  );
  const text_67a5065f267b = translate(locale, 'catalog.messages.topics.conversationTopics.label');
  const text_eac5a12c8992 = translate(locale, 'catalog.messages.topics.conversationTopics.hint');
  const text_65693f7108d5 = translate(locale, 'catalog.messages.topics.conversationTopics.title');
  const text_faf0783a4cef = translate(
    locale,
    'catalog.messages.topics.conversationTopics.titleVariant2',
  );
  const text_592c8cbd7fc9 = translate(locale, 'catalog.messages.topics.conversationTopics.trigger');
  const text_070e012967e4 = translate(
    locale,
    'catalog.messages.topics.conversationTopics.description',
  );
  const text_5d148496581b = translate(
    locale,
    'catalog.messages.topics.conversationTopics.titleVariant3',
  );
  const text_e8fed4d47d62 = translate(
    locale,
    'catalog.account.notificationSettings.shared.assignments',
  );
  const text_aae3c4a0c257 = translate(
    locale,
    'catalog.account.notificationSettings.shared.results',
  );
  const text_92797051c40c = translate(
    locale,
    'catalog.account.notificationSettings.shared.sessions',
  );
  const text_5dc634b07b21 = translate(
    locale,
    'catalog.account.notificationSettings.shared.reports',
  );
  const text_016c18389868 = translate(
    locale,
    'catalog.account.notificationSettings.shared.invitations',
  );
  const text_36e2e9a2e4a1 = translate(
    locale,
    'catalog.account.notificationSettings.shared.accountSecurity',
  );
  const text_327a658aba96 = translate(
    locale,
    'catalog.account.notificationSettings.notificationSettings.ariaLabel',
  );
  const text_b05e4b9892e2 = translate(
    locale,
    'catalog.account.notificationSettings.notificationSettings.subtitle',
  );
  const text_a1e394cdbcf2 = translate(
    locale,
    'catalog.account.notificationSettings.notificationSettings.title',
  );
  const text_b8451239c1bb = translate(
    locale,
    'catalog.account.notificationSettings.notificationSettings.description',
  );
  const text_de7d3b6c7249 = translate(
    locale,
    'catalog.account.notificationSettings.notificationSettings.descriptionVariant2',
  );
  const text_86642a4557c6 = translate(
    locale,
    'catalog.account.notificationSettings.notificationSettings.descriptionVariant3',
  );
  const text_fd171c24dcfc = translate(
    locale,
    'catalog.account.notificationSettings.notificationSettings.descriptionVariant4',
  );
  const text_63693d28fdf3 = translate(
    locale,
    'catalog.account.notificationSettings.notificationSettings.titleVariant2',
  );
  const text_8c12a8350a0e = translate(
    locale,
    'catalog.account.notificationSettings.preferenceForm.labelVariant2',
  );
  const text_c7362666bdce = translate(
    locale,
    'catalog.account.notificationSettings.preferenceForm.labelVariant3',
  );
  const text_d79df76cab90 = translate(
    locale,
    'catalog.account.notificationSettings.preferenceForm.labelVariant4',
  );
  const text_631f359ae660 = translate(
    locale,
    'catalog.account.notificationSettings.preferenceForm.labelVariant5',
  );
  const text_988da0ee1c79 = translate(
    locale,
    'catalog.account.notificationSettings.preferenceForm.labelVariant6',
  );
  const text_9547b882b1cf = translate(
    locale,
    'catalog.account.notificationSettings.preferenceForm.labelVariant7',
  );
  const text_083a0ab6b295 = translate(
    locale,
    'catalog.account.notificationSettings.preferenceForm.description',
  );
  const text_49a3bb5d02f6 = translate(
    locale,
    'catalog.account.notifications.notificationsPage.menu',
  );
  const text_98328e62b409 = translate(
    locale,
    'catalog.account.notifications.notificationsPage.ariaLabel',
  );
  const text_78887da22764 = translate(
    locale,
    'catalog.school.assessmentResults.assignmentHistory.hint',
  );
  const text_515ee981f4a0 = translate(
    locale,
    'catalog.account.notifications.notificationsPage.ariaLabelVariant2',
  );
  const text_f707420decb3 = translate(
    locale,
    'catalog.account.notifications.notificationsPage.description',
  );
  const text_cb1e79eee77e = translate(
    locale,
    'catalog.account.notifications.notificationsPage.ariaLabelVariant3',
  );
  const text_1999b6d24abb = translate(
    locale,
    'catalog.account.notifications.notificationsPage.title',
  );
  const text_58b634557905 = translate(locale, 'catalog.account.pages.personalHome.titleVariant2');
  const text_be6ad26a2907 = translate(locale, 'catalog.account.pages.personalHome.description');
  const text_2cb3fe307efb = translate(locale, 'catalog.account.pages.personalHome.titleVariant3');
  const text_bc5dba82dc68 = translate(
    locale,
    'catalog.account.pages.personalHome.descriptionVariant2',
  );
  const text_8fa4122032f4 = translate(locale, 'catalog.account.pages.personalHome.titleVariant4');
  const text_38f053ad5286 = translate(
    locale,
    'catalog.account.pages.personalHome.descriptionVariant3',
  );
  const text_3a2a401438ce = translate(locale, 'catalog.account.pages.personalHome.titleVariant5');
  const text_cd91c90b6565 = translate(
    locale,
    'catalog.account.pages.personalHome.descriptionVariant4',
  );
  const text_b929671ed22f = translate(locale, 'catalog.account.pages.personalHome.titleVariant6');
  const text_7efe1b3a70de = translate(
    locale,
    'catalog.account.pages.personalHome.descriptionVariant5',
  );
  const text_6b1ac4d74206 = translate(locale, 'catalog.account.pages.personalHome.titleVariant7');
  const text_d4a1c2a050f1 = translate(
    locale,
    'catalog.account.pages.personalHome.descriptionVariant6',
  );
  const format_3d34ebe177d6 = (value0: unknown) =>
    translate(locale, 'catalog.account.pages.personalHome.titleVariant8', {
      value0: String(value0),
    });
  const text_b9c5b60f445c = translate(
    locale,
    'catalog.account.pages.personalHome.descriptionVariant7',
  );
  const text_338907839d78 = translate(
    locale,
    'catalog.account.pages.personalHome.descriptionVariant8',
  );
  const text_878db5df132b = translate(
    locale,
    'catalog.account.pages.personalHome.descriptionVariant9',
  );
  const text_97abd9bfcbc0 = translate(
    locale,
    'catalog.account.pages.personalHome.descriptionVariant10',
  );
  const text_4ee5ce4fd1a6 = translate(
    locale,
    'catalog.account.pages.personalHome.descriptionVariant11',
  );
  const text_52fa408fc93a = translate(locale, 'catalog.account.pages.personalHome.label');
  const text_774f1d6b2910 = translate(locale, 'catalog.account.pages.personalHome.labelVariant2');
  const text_d34d90474c92 = translate(
    locale,
    'catalog.account.pages.personalProfile.labelVariant4',
  );
  const text_becb77371bdf = translate(locale, 'catalog.account.pages.personalProfile.description');
  const text_7f941e8233a2 = translate(locale, 'catalog.account.pages.personalProfile.actions');
  const text_8aa6893911d9 = translate(locale, 'catalog.account.pages.personalProfile.menu');
  const text_61d235c5d463 = translate(locale, 'catalog.account.pages.personalProfile.ariaLabel');
  const text_2690bee9ac93 = translate(
    locale,
    'catalog.account.pages.personalProfile.labelVariant5',
  );
  const text_d7429b08c9cf = translate(
    locale,
    'catalog.account.pages.personalProfile.labelVariant6',
  );
  const text_7511feb9767e = translate(
    locale,
    'catalog.account.pages.personalProfile.ariaLabelVariant2',
  );
  const text_f56cfcd67f9c = translate(
    locale,
    'catalog.account.accountHelp.communicationStatus.title',
  );
  const text_c97a6f291fe6 = translate(
    locale,
    'catalog.account.accountHelp.communicationStatus.titleVariant2',
  );
  const text_96b3a0fde540 = translate(
    locale,
    'catalog.account.accountHelp.communicationStatus.titleVariant3',
  );
  const account_logout = translate(locale, 'catalog.controls.accountLogout');
  const text_89b515f684ce = translate(locale, 'catalog.account.pages.accountIdentifier.ariaLabel');
  const text_72c0b5c79c22 = translate(locale, 'catalog.account.pages.accountIdentifier.label');
  const text_a0a416aef2e7 = translate(
    locale,
    'catalog.account.pages.accountIdentifier.description',
  );
  const text_59a007742acf = translate(
    locale,
    'catalog.account.pages.accountIdentifier.descriptionVariant2',
  );
  const text_dfa644fe2ec0 = translate(locale, 'catalog.account.pages.personalPending.text');
  const text_bf28dfb51c5d = translate(locale, 'catalog.account.pages.personalPending.textVariant2');
  const text_fb5f200e68b3 = translate(locale, 'catalog.account.pages.personalPending.textVariant3');
  const text_177460222287 = translate(locale, 'catalog.account.pages.personalPending.title');
  const text_29c02fa4bd09 = translate(locale, 'catalog.school.classDetail.shared.label');
  const text_7bc42d578dfb = translate(
    locale,
    'catalog.account.profileEdit.personalProfileEdit.labelVariant2',
  );
  const text_9329e1335db1 = translate(
    locale,
    'catalog.account.profileEdit.personalProfileEdit.hint',
  );
  const text_79778d4644fa = translate(
    locale,
    'catalog.account.profileEdit.personalProfileEdit.hintVariant2',
  );
  const text_531e18f7acb8 = translate(locale, 'catalog.account.profileModel.profilePatch.label');
  const text_988ada1c5b97 = translate(locale, 'catalog.account.profilePhoto.profileAvatar.label');
  const text_b3b3f1b6a329 = translate(locale, 'catalog.account.profilePhoto.save.label');
  const text_6d2f60a19929 = translate(locale, 'catalog.account.profilePhoto.save.labelVariant2');
  const text_81387363cbf9 = translate(
    locale,
    'catalog.account.profilePhoto.profilePhotoEditor.ariaLabel',
  );
  const text_c54182000e02 = translate(
    locale,
    'catalog.account.profilePhoto.profilePhotoEditor.alt',
  );
  const text_cb7c102e0609 = translate(
    locale,
    'catalog.account.profilePhoto.profilePhotoEditor.description',
  );
  const text_679d612cbfb1 = translate(
    locale,
    'catalog.account.profilePhoto.profilePhotoEditor.fieldLabel',
  );
  const text_6e3ddb3deb6e = translate(
    locale,
    'catalog.account.profilePhoto.profilePhotoEditor.ariaLabelVariant2',
  );
  const text_2295bdb30596 = translate(
    locale,
    'catalog.account.profilePhoto.profilePhotoEditor.label',
  );
  const text_8474776a5a95 = translate(
    locale,
    'catalog.account.profilePhoto.profilePhotoEditor.labelVariant2',
  );
  const text_a8c3522a70b0 = translate(
    locale,
    'catalog.account.profilePhoto.profilePhotoEditor.descriptionVariant2',
  );
  const text_1f91726d3ebc = translate(
    locale,
    'catalog.account.profilePhoto.profilePhotoEditor.labelVariant3',
  );
  const text_43bcd5743f72 = translate(
    locale,
    'catalog.account.profilePhoto.profilePhotoEditor.labelVariant4',
  );
  const format_8d561def130a = (value0: unknown) =>
    translate(locale, 'catalog.account.profilePhoto.profilePhotoEditor.labelVariant5', {
      value0: String(value0),
    });
  const text_a0a04eb3df38 = translate(
    locale,
    'catalog.account.profilePhoto.profilePhotoEditor.ariaLabelVariant3',
  );
  const text_15c9eafb834f = translate(
    locale,
    'catalog.account.profilePhoto.profilePhotoEditor.descriptionVariant3',
  );
  const text_d6541f139845 = translate(
    locale,
    'catalog.school.quickActions.schoolQuickActions.title',
  );
  const text_ffa8517fa9b7 = translate(
    locale,
    'catalog.school.searchModel.normalizeSchoolSearch.label',
  );
  const text_ca3c4420b9b8 = translate(
    locale,
    'catalog.school.schoolPortal.personalEducation.label',
  );
  const text_e7b1ccd0bda3 = translate(locale, 'catalog.school.manager.classes.label');
  const text_d61b3d58a5e7 = translate(
    locale,
    'catalog.school.schoolPortal.personalEducation.labelVariant2',
  );
  const text_82ec67c14936 = translate(
    locale,
    'catalog.school.schoolPortal.personalEducation.labelVariant3',
  );
  const text_589d5004f227 = translate(
    locale,
    'catalog.school.classSettings.classSettings.moreLabel',
  );
  const text_13e372aa992c = translate(
    locale,
    'catalog.school.schoolPortal.personalEducation.description',
  );
  const text_0cff2209b91a = translate(locale, 'catalog.school.schoolPortal.workspaceList.label');
  const text_aa11114d1a2f = translate(locale, 'catalog.school.schoolPortal.workspaceList.title');
  const text_d738b763f126 = translate(
    locale,
    'catalog.school.schoolPortal.workspaceList.description',
  );
  const text_14130edb2ced = translate(
    locale,
    'catalog.school.childSelector.childSelector.ariaLabel',
  );
  const text_2675dd46965d = translate(locale, 'catalog.school.learning.teacherLearners.label');
  const text_8b56533a0281 = translate(
    locale,
    'catalog.school.parentWorkspace.parentResults.description',
  );
  const text_248322604318 = translate(locale, 'catalog.school.parentWorkspace.parentResults.title');
  const text_f45e2124d2b3 = translate(
    locale,
    'catalog.school.activityDelivery.activityDeliveryStatus.ariaLabel',
  );
  const text_cbffec0216d9 = translate(
    locale,
    'catalog.school.activityDelivery.activityDeliveryStatus.description',
  );
  const text_7e774d827d0c = translate(
    locale,
    'catalog.school.activityDelivery.activityDeliveryStatus.label',
  );
  const text_131283425e90 = translate(
    locale,
    'catalog.school.activityDelivery.deliveryLookup.title',
  );
  const text_50eee55c9937 = translate(
    locale,
    'catalog.school.activityDelivery.deliveryLookup.label',
  );
  const text_872445576c9b = translate(
    locale,
    'catalog.school.activityDelivery.deliveryLookup.labelVariant2',
  );
  const text_f6a1af6f6496 = translate(
    locale,
    'catalog.school.activityDelivery.deliveryLookup.labelVariant3',
  );
  const text_41483c9e8785 = translate(
    locale,
    'catalog.school.activityDelivery.deliveryLookup.pending',
  );
  const text_cd8457762e8c = translate(
    locale,
    'catalog.school.activityDelivery.deliveryLookup.delivered',
  );
  const text_74c4a12d53da = translate(
    locale,
    'catalog.school.activityDelivery.deliveryLookup.superseded',
  );
  const text_47d0719f27c1 = translate(
    locale,
    'catalog.school.assessmentResults.assessmentHistory.title',
  );
  const text_5592e226d3dc = translate(
    locale,
    'catalog.school.assessmentResults.assessmentHistory.titleVariant2',
  );
  const text_6fd4ea2ac138 = translate(
    locale,
    'catalog.school.assessmentResults.assignmentHistory.heading',
  );
  const text_24e566f7905f = translate(
    locale,
    'catalog.school.assessmentResults.assignmentHistory.label',
  );
  const text_9ea506c7898d = translate(
    locale,
    'catalog.school.assessmentResults.assignmentHistory.labelVariant2',
  );
  const text_28a910fd0f3f = translate(
    locale,
    'catalog.school.assessmentResults.assignmentHistory.title',
  );
  const text_1447bc999cc2 = translate(
    locale,
    'catalog.school.assessmentResults.examHistory.heading',
  );
  const text_cb86a53fa7a6 = translate(locale, 'catalog.school.assessmentResults.examHistory.label');
  const text_e82ba27cb37f = translate(
    locale,
    'catalog.school.assessmentResults.examHistory.labelVariant2',
  );
  const text_7dee19807d8f = translate(locale, 'catalog.school.assessmentResults.examHistory.title');
  const text_e53e2ee5f402 = translate(
    locale,
    'catalog.school.assessmentResults.assessmentResult.title',
  );
  const text_321d09514a3f = translate(
    locale,
    'catalog.school.assessmentResults.assessmentResult.titleVariant2',
  );
  const text_f3bcbf2e028e = translate(
    locale,
    'catalog.school.assessmentResults.assessmentResult.titleVariant3',
  );
  const text_8dc330a401b6 = translate(
    locale,
    'catalog.school.assessmentResults.assessmentResult.description',
  );
  const text_993184c04686 = translate(
    locale,
    'catalog.school.assessmentResults.examResult.heading',
  );
  const text_06cb849dea5b = translate(
    locale,
    'catalog.school.assessmentResults.examResult.description',
  );
  const text_4be8404a5b20 = translate(
    locale,
    'catalog.school.assessmentResults.resultCard.heading',
  );
  const text_de1696e646ee = translate(locale, 'catalog.school.assessmentResults.resultCard.label');
  const text_928bdfd562d1 = translate(
    locale,
    'catalog.school.assessmentResults.resultCard.labelVariant2',
  );
  const text_6310111c0383 = translate(
    locale,
    'catalog.school.assessmentResults.resultCard.headingVariant2',
  );
  const text_a592243bf557 = translate(
    locale,
    'catalog.school.assessmentResults.resultCard.description',
  );
  const format_838449e97408 = (value0: unknown) =>
    translate(locale, 'catalog.school.assessmentResults.resultCard.descriptionVariant2', {
      value0: String(value0),
    });
  const text_75b3b6a69681 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditPage.title',
  );
  const text_1d3577cf9675 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditPage.titleVariant2',
  );
  const text_fea95daa2cd8 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditor.heading',
  );
  const text_fa2690fb6104 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditor.description',
  );
  const text_187e46cf3b71 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditor.label',
  );
  const text_44e4555f21d7 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditor.button',
  );
  const text_dd322d284113 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditor.rowsVariant2',
  );
  const text_fbf33464a790 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditor.rowsVariant3',
  );
  const text_25823dfdfd3f = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditor.rowsVariant4',
  );
  const text_9f129855c90d = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditor.rowsVariant5',
  );
  const text_1acb0e529075 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditor.rowsVariant6',
  );
  const text_d70d2d795615 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditor.rowsVariant7',
  );
  const text_5c7f069cd852 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditor.rowsVariant8',
  );
  const text_c864088e1061 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditor.labelVariant2',
  );
  const text_1d3c268468ff = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditor.labelVariant3',
  );
  const text_0e469bc1ffab = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditor.labelVariant4',
  );
  const text_8dd151936022 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentEditor.fieldLabel',
  );
  const text_56c43e096bb9 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentPublish.label',
  );
  const text_b48aed6cd968 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentPublish.labelVariant2',
  );
  const text_fcd548d11d3f = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentPublish.labelVariant3',
  );
  const text_c23a4b046c4e = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentPublish.labelVariant4',
  );
  const text_250a7c7f7fe9 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentPublish.labelVariant5',
  );
  const text_e6701e88678e = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentPublish.title',
  );
  const text_d165c340ec56 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentPublish.trigger',
  );
  const text_2391d7b29480 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentPublish.confirm',
  );
  const text_a6eef9f48911 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentPublish.description',
  );
  const text_31b5276a70f5 = translate(
    locale,
    'catalog.school.assignmentEditor.assignmentPublish.labelVariant6',
  );
  const text_b718bc161b9e = translate(
    locale,
    'catalog.school.assignmentEvaluation.assignmentEvaluationQueue.title',
  );
  const text_0731f9491612 = translate(locale, 'catalog.school.assignmentEvaluation.queue.label');
  const text_fa55e47f28bc = translate(locale, 'catalog.school.assignmentEvaluation.queue.option');
  const text_f125a09fb052 = translate(
    locale,
    'catalog.school.assignmentEvaluation.queue.fieldLabel',
  );
  const text_96408ba3e64d = translate(locale, 'catalog.school.assignmentEvaluation.queue.hint');
  const text_d3da6e382b7b = translate(locale, 'catalog.school.assignmentEvaluation.queue.title');
  const text_c4becb06f465 = translate(
    locale,
    'catalog.school.assignmentEvaluation.assignmentEvaluationPage.title',
  );
  const text_64ff9fb09fcd = translate(
    locale,
    'catalog.school.assignmentEvaluation.assignmentEvaluationPage.titleVariant2',
  );
  const text_699df53d9134 = translate(
    locale,
    'catalog.school.assignmentEvaluation.submissionRead.description',
  );
  const text_b7504f07794e = translate(
    locale,
    'catalog.school.assignmentEvaluation.submissionRead.heading',
  );
  const text_b07222592c31 = translate(
    locale,
    'catalog.school.assignmentEvaluation.submissionRead.descriptionVariant2',
  );
  const text_685509581d12 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationFile.hint',
  );
  const text_ab55214d3f76 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationFile.hintVariant2',
  );
  const text_6a835b3d71f3 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationFile.label',
  );
  const text_fddd72f44b1a = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationFile.labelVariant2',
  );
  const text_6f83baa49c64 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationFile.ariaLabel',
  );
  const text_6373daa09bbc = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationFile.labelVariant3',
  );
  const text_0a907e4db7e6 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationForm.description',
  );
  const text_f74b92f4e375 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationForm.label',
  );
  const text_b6efac56c22b = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationForm.labelVariant2',
  );
  const text_93d697d4f295 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationForm.heading',
  );
  const text_b258bdb17ed3 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationForm.headingVariant2',
  );
  const format_afd74191ca72 = (value0: unknown) =>
    translate(locale, 'catalog.school.assignmentEvaluation.evaluationForm.labelVariant3', {
      value0: String(value0),
    });
  const text_3adafc73e1d2 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationForm.labelVariant4',
  );
  const text_29b4c343a306 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationForm.labelVariant5',
  );
  const text_bae472294345 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationForm.headingVariant3',
  );
  const text_65815ac74e0f = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationForm.descriptionVariant2',
  );
  const text_941348bfcf12 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationForm.labelVariant6',
  );
  const text_5a351482a930 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationForm.labelVariant7',
  );
  const text_443deeea74b8 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationForm.labelVariant8',
  );
  const text_ae21f41e1594 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationReview.title',
  );
  const text_0d12062fab6e = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationReview.label',
  );
  const text_e66b52706c41 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationReview.heading',
  );
  const text_0a1a85c1271a = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationReview.labelVariant2',
  );
  const text_7b9c695e1e57 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationReview.labelVariant3',
  );
  const text_32a672994436 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationReview.labelVariant4',
  );
  const text_5ea656f46842 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationReview.description',
  );
  const text_9f5a7c3ec8cf = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationReview.titleVariant2',
  );
  const text_192eea1785f1 = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationReview.descriptionVariant2',
  );
  const text_9bd14215e24e = translate(
    locale,
    'catalog.school.assignmentEvaluation.evaluationReview.confirm',
  );
  const text_89f2f0361773 = translate(locale, 'catalog.school.calendarModel.calendarDate.label');
  const format_6b7e4665ee37 = (value0: unknown, value1: unknown) =>
    translate(locale, 'catalog.school.calendarModel.compactWeekLabel.label', {
      value0: String(value0),
      value1: String(value1),
    });
  const format_d70df362599d = (
    value0: unknown,
    value1: unknown,
    value2: unknown,
    value3: unknown,
  ) =>
    translate(locale, 'catalog.school.calendarModel.compactWeekLabel.labelVariant2', {
      value0: String(value0),
      value1: String(value1),
      value2: String(value2),
      value3: String(value3),
    });
  const text_c5dc986b8129 = translate(locale, 'catalog.school.childSelector.childSelector.heading');
  const text_7c4ad9f5aae7 = translate(
    locale,
    'catalog.school.childSelector.childSelector.description',
  );
  const text_86937d1bb9f1 = translate(
    locale,
    'catalog.school.childSelector.childSelector.descriptionVariant2',
  );
  const text_3958c9bcedb4 = translate(locale, 'catalog.school.childSelector.childSelector.label');
  const text_7d06b69aad65 = translate(
    locale,
    'catalog.school.childSelector.childSelector.labelVariant2',
  );
  const text_91082bc0cbdc = translate(
    locale,
    'catalog.school.childSelector.childSelector.fieldLabel',
  );
  const text_665daedc1ba7 = translate(locale, 'catalog.school.childSelector.childSelector.option');
  const text_503b02cb8da5 = translate(
    locale,
    'catalog.school.childSelector.childSelector.optionVariant2',
  );
  const text_a27cb9baf762 = translate(locale, 'catalog.school.childSelector.childSelector.title');
  const text_c02cc9f23833 = translate(
    locale,
    'catalog.school.childSelector.childSelector.descriptionVariant3',
  );
  const text_c75948a71a2d = translate(locale, 'catalog.school.classDetail.shared.labelVariant2');
  const text_4f7293cf5780 = translate(locale, 'catalog.school.classDetail.shared.labelVariant3');
  const text_3f6941f28393 = translate(
    locale,
    'catalog.school.classDetail.classSectionNavigation.ariaLabel',
  );
  const text_951b90b58d3d = translate(locale, 'catalog.school.classDetail.classDetail.ariaLabel');
  const text_ad3bf2c81977 = translate(locale, 'catalog.school.classDetail.parentClasses.title');
  const text_2655b36aa32c = translate(
    locale,
    'catalog.school.classDetail.parentClasses.description',
  );
  const text_48743e694ff4 = translate(
    locale,
    'catalog.school.classDetail.parentClasses.titleVariant2',
  );
  const text_2a9b0d8ae50f = translate(
    locale,
    'catalog.school.classDetail.parentClasses.titleVariant3',
  );
  const text_ca38497f0734 = translate(
    locale,
    'catalog.school.classDetail.parentClasses.titleVariant4',
  );
  const text_e82efffd7b2d = translate(
    locale,
    'catalog.school.classMembers.classMembersOverview.label',
  );
  const text_0766ac45d984 = translate(
    locale,
    'catalog.school.creationPages.classMembersPage.title',
  );
  const text_946c6e906859 = translate(locale, 'catalog.school.creationPages.classCreator.heading');
  const text_f911d7c42a09 = translate(locale, 'catalog.school.creationPages.classCreator.label');
  const text_78535b54c92b = translate(
    locale,
    'catalog.school.creationPages.classCreator.labelVariant2',
  );
  const text_29f48210ac93 = translate(
    locale,
    'catalog.school.creationPages.classCreator.labelVariant3',
  );
  const text_cc708e53902b = translate(
    locale,
    'catalog.school.creationPages.classCreator.labelVariant4',
  );
  const text_e0c1b3a8ec7a = translate(
    locale,
    'catalog.school.creationPages.classCreator.labelVariant5',
  );
  const text_5fb4677a90df = translate(locale, 'catalog.school.creationPages.classCreator.error');
  const text_eabfbd7982f4 = translate(
    locale,
    'catalog.school.creationPages.classCreator.rowsVariant2',
  );
  const text_1227743339e4 = translate(locale, 'catalog.school.creationPages.classCreator.notice');
  const text_9f30c2048bc7 = translate(
    locale,
    'catalog.school.creationPages.classCreator.createLabel',
  );
  const text_51add6a204d5 = translate(
    locale,
    'catalog.school.creationPages.classCreator.createLabelVariant2',
  );
  const text_bc7837ca0bbb = translate(locale, 'catalog.school.catalog.schoolCatalog.action');
  const text_c19ede0cddae = translate(
    locale,
    'catalog.school.catalog.schoolCatalog.actionVariant2',
  );
  const text_a8e9400f558e = translate(
    locale,
    'catalog.school.creationPages.catalogCreator.heading',
  );
  const text_55dd273e4ada = translate(
    locale,
    'catalog.school.creationPages.catalogCreator.headingVariant2',
  );
  const text_75454f626ebf = translate(locale, 'catalog.school.creationPages.catalogCreator.label');
  const text_e847e6618d02 = translate(locale, 'catalog.school.creationPages.catalogCreator.error');
  const text_9398dccd15ef = translate(locale, 'catalog.school.catalog.schoolCatalog.title');
  const text_8ce15ef5c0a9 = translate(locale, 'catalog.school.catalog.schoolCatalog.titleVariant2');
  const text_8a8bca7672c8 = translate(locale, 'catalog.school.schedule.schedule.action');
  const text_ea3eced42f9c = translate(locale, 'catalog.school.creationPages.sessionCreator.rows');
  const text_73b7befc5afa = translate(locale, 'catalog.school.creationPages.sessionCreator.error');
  const text_00f6d8e48e00 = translate(locale, 'catalog.school.creationPages.examCreatePage.title');
  const text_3a48c2c3e3b8 = translate(locale, 'catalog.school.creationPages.examCreator.rows');
  const text_0fe100cdea24 = translate(
    locale,
    'catalog.school.creationPages.examCreator.rowsVariant2',
  );
  const text_938008426aca = translate(locale, 'catalog.school.creationPages.examCreator.button');
  const text_a748d1afb9b2 = translate(locale, 'catalog.school.creationPages.examCreator.notice');
  const text_8476a4fa8850 = translate(locale, 'catalog.school.creationPages.examCreator.error');
  const text_981230e1e35e = translate(locale, 'catalog.school.creationPages.examCreator.label');
  const text_4a72e6b798a7 = translate(
    locale,
    'catalog.school.creationPages.examCreator.labelVariant2',
  );
  const text_2cced62fbe37 = translate(
    locale,
    'catalog.school.creationPages.examCreator.labelVariant3',
  );
  const text_6c1546f241c8 = translate(
    locale,
    'catalog.school.creationPages.examCreator.labelVariant4',
  );
  const text_61f1cd67e9a3 = translate(
    locale,
    'catalog.school.creationPages.examCreator.fieldLabel',
  );
  const text_c82d6822d030 = translate(
    locale,
    'catalog.school.creationPages.guardianCreatePage.title',
  );
  const text_78bf2b9b9225 = translate(
    locale,
    'catalog.school.creationPages.questionCreatePage.title',
  );
  const text_e5b141057b67 = translate(locale, 'catalog.school.directoryView.directoryHeader.label');
  const text_11a6a5d76e76 = translate(locale, 'catalog.school.directoryView.directoryHeader.title');
  const text_34e7820beb9d = translate(
    locale,
    'catalog.school.directoryView.directoryHeader.titleVariant2',
  );
  const text_86a659343e8f = translate(
    locale,
    'catalog.school.directoryView.directoryHeader.description',
  );
  const text_318c4a9036f3 = translate(
    locale,
    'catalog.school.directoryView.directoryHeader.descriptionVariant2',
  );
  const text_68c9cbc200a9 = translate(
    locale,
    'catalog.school.directoryView.directoryHeader.action',
  );
  const text_4f417e40c6d1 = translate(
    locale,
    'catalog.school.directoryView.directoryHeader.ariaLabel',
  );
  const text_1145531ebd7a = translate(locale, 'catalog.school.directory.memberPicker.label');
  const text_e6598afab142 = translate(
    locale,
    'catalog.school.directory.memberPicker.labelVariant2',
  );
  const text_21bd12880c60 = translate(
    locale,
    'catalog.school.directory.memberPicker.labelVariant3',
  );
  const text_3419a22ae8f0 = translate(
    locale,
    'catalog.school.directory.memberPicker.labelVariant4',
  );
  const text_b1f76db217bd = translate(locale, 'catalog.school.directory.memberPicker.option');
  const text_4cdeeb638917 = translate(locale, 'catalog.school.directory.classRoster.title');
  const text_a803103e88cf = translate(locale, 'catalog.school.directory.classRoster.titleVariant2');
  const text_bd48b6b60f08 = translate(locale, 'catalog.school.directory.classRoster.labelVariant2');
  const text_9d08b60ae631 = translate(locale, 'catalog.school.directory.classRoster.labelVariant3');
  const text_454d4aebcf48 = translate(locale, 'catalog.school.directory.endControl.title');
  const text_e09a66220579 = translate(locale, 'catalog.school.directory.endControl.titleVariant2');
  const text_276cb596ac92 = translate(locale, 'catalog.school.directory.endControl.trigger');
  const text_329f02ad417c = translate(locale, 'catalog.school.directory.endControl.confirm');
  const text_7e52cd6c1407 = translate(locale, 'catalog.school.directory.endControl.description');
  const text_c1259e061304 = translate(
    locale,
    'catalog.school.directory.endControl.descriptionVariant2',
  );
  const text_88ee345f182d = translate(locale, 'catalog.school.directory.classRoster.titleVariant3');
  const text_7469916c83c5 = translate(locale, 'catalog.school.catalog.schoolCatalog.label');
  const text_65d3d3894fde = translate(locale, 'catalog.school.catalog.schoolCatalog.labelVariant2');
  const text_f240dea8c236 = translate(
    locale,
    'catalog.school.creationPages.classCreator.rowsVariant3',
  );
  const text_fe4c80e49640 = translate(
    locale,
    'catalog.school.evaluationModel.shared.awaitingEvaluation',
  );
  const text_866744ee20e1 = translate(
    locale,
    'catalog.school.evaluationModel.shared.awaitingGrading',
  );
  const text_7221d867e773 = translate(locale, 'catalog.school.evaluationModel.shared.draft');
  const text_09e66baa1023 = translate(
    locale,
    'catalog.school.evaluationModel.shared.correctionDraft',
  );
  const text_c5cb7fbbb9a5 = translate(
    locale,
    'catalog.school.evaluationModel.shared.readyForRelease',
  );
  const text_6069a7cef83c = translate(locale, 'catalog.school.evaluationModel.shared.superseded');
  const text_74061dd83395 = translate(
    locale,
    'catalog.school.evaluationModel.shared.awaitingRelease',
  );
  const text_b439b4e56bb0 = translate(locale, 'catalog.school.examFiles.examAnswerFiles.ariaLabel');
  const text_d50adbf6e0b9 = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.description',
  );
  const text_b964b3c3580f = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.descriptionVariant2',
  );
  const text_1cff2dd80daa = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.descriptionVariant3',
  );
  const text_8db870221ba1 = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.descriptionVariant4',
  );
  const text_03708fe63973 = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.descriptionVariant5',
  );
  const text_e3ec7a8925bb = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.ariaLabelVariant2',
  );
  const text_f8f86f78eba4 = translate(locale, 'catalog.school.examFiles.examAnswerFiles.label');
  const text_d3f1f47d3218 = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.labelVariant2',
  );
  const text_82ab4ab38d75 = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.descriptionVariant6',
  );
  const text_25e99a8def0a = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.ariaLabelVariant3',
  );
  const text_f5bcc4fdc106 = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.labelVariant3',
  );
  const text_99018e28b4f5 = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.descriptionVariant7',
  );
  const text_f403362f5b06 = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.descriptionVariant8',
  );
  const text_47e46ddabacf = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.descriptionVariant9',
  );
  const text_2a65835729e2 = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.descriptionVariant10',
  );
  const text_64197e65a1c9 = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.labelVariant4',
  );
  const text_d8fbdcdc1e91 = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.labelVariant5',
  );
  const text_0cce97418be8 = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.labelVariant6',
  );
  const text_2b54916cf17a = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.labelVariant7',
  );
  const text_d5b9e3a11d42 = translate(
    locale,
    'catalog.school.examFiles.examAnswerFiles.labelVariant8',
  );
  const text_46ca07730cdf = translate(locale, 'catalog.school.examGrading.examGradingQueue.title');
  const text_a6312a1b83ba = translate(locale, 'catalog.school.examGrading.examQueue.label');
  const text_61f6dd684692 = translate(locale, 'catalog.school.examGrading.examGradingPage.title');
  const text_9fec0601e196 = translate(
    locale,
    'catalog.school.examGrading.examGradingPage.titleVariant2',
  );
  const text_97ab3fa3cf71 = translate(
    locale,
    'catalog.school.examGrading.examGradingPage.titleVariant3',
  );
  const text_67bfb548ca56 = translate(locale, 'catalog.school.examGrading.gradingLoader.heading');
  const text_2f8cf11752bd = translate(
    locale,
    'catalog.school.examGrading.gradingLoader.description',
  );
  const text_9a3574899319 = translate(locale, 'catalog.school.examGrading.gradingLoader.label');
  const text_a375a0ddd14d = translate(locale, 'catalog.school.examGrading.gradeOverview.heading');
  const text_a2c10c627424 = translate(
    locale,
    'catalog.school.examGrading.gradeOverview.headingVariant2',
  );
  const text_8d6ea6982b74 = translate(
    locale,
    'catalog.school.examGrading.gradeOverview.headingVariant3',
  );
  const text_86657c1093a3 = translate(
    locale,
    'catalog.school.examGrading.gradeOverview.description',
  );
  const text_967b4e9dca84 = translate(locale, 'catalog.school.examGrading.gradeOverview.label');
  const text_54753d4394ba = translate(
    locale,
    'catalog.school.examGrading.gradeOverview.labelVariant2',
  );
  const text_9c641f40e0f6 = translate(
    locale,
    'catalog.school.examGrading.gradeOverview.labelVariant3',
  );
  const text_95612a20d459 = translate(
    locale,
    'catalog.school.examGrading.gradeOverview.labelVariant4',
  );
  const text_69f2db252882 = translate(
    locale,
    'catalog.school.examGrading.gradeOverview.labelVariant5',
  );
  const text_75712d983c36 = translate(locale, 'catalog.school.examGrading.gradeQuestion.heading');
  const text_f587875aa61f = translate(
    locale,
    'catalog.school.examGrading.gradeQuestion.headingVariant2',
  );
  const text_9dbf97d6d529 = translate(
    locale,
    'catalog.school.examGrading.gradeQuestion.description',
  );
  const text_7e1d8f3f9e76 = translate(
    locale,
    'catalog.school.examGrading.gradeQuestion.descriptionVariant2',
  );
  const text_7ceceddd5eb1 = translate(
    locale,
    'catalog.school.examGrading.gradeQuestion.headingVariant3',
  );
  const text_f5603f353dad = translate(locale, 'catalog.school.examGrading.gradeQuestion.label');
  const text_f4ebeba6baa8 = translate(
    locale,
    'catalog.school.examGrading.gradeQuestion.labelVariant2',
  );
  const text_8e1f490a8728 = translate(locale, 'catalog.school.examGrading.completeGrade.heading');
  const text_c5b6e5e70c54 = translate(locale, 'catalog.school.examGrading.completeGrade.trigger');
  const text_d0da8aff4010 = translate(
    locale,
    'catalog.school.examGrading.completeGrade.description',
  );
  const text_7ab236ef6063 = translate(locale, 'catalog.school.examGrading.gradeReview.label');
  const text_1ea90ff0689b = translate(
    locale,
    'catalog.school.examGrading.gradeReview.labelVariant2',
  );
  const text_12b87e3b4db2 = translate(locale, 'catalog.school.examGrading.gradeReview.description');
  const text_878e832f0570 = translate(
    locale,
    'catalog.school.examGrading.gradeReview.labelVariant3',
  );
  const text_03b0d57113ee = translate(locale, 'catalog.school.examGrading.gradeReview.title');
  const text_daaf8ba1096e = translate(locale, 'catalog.school.examGrading.gradeReview.confirm');
  const text_ea8277d04c34 = translate(locale, 'catalog.school.examGrading.gradeCorrection.heading');
  const text_47fc73d1bf35 = translate(
    locale,
    'catalog.school.examGrading.gradeCorrection.description',
  );
  const text_17ae215bc380 = translate(locale, 'catalog.school.examGrading.gradeCorrection.label');
  const text_eddf3e7e605e = translate(locale, 'catalog.school.examReview.examReviewPage.title');
  const text_611e211b9254 = translate(locale, 'catalog.school.examReview.examReview.label');
  const text_5e2c83ade19c = translate(locale, 'catalog.school.examReview.examReview.labelVariant2');
  const text_12dfa243b33e = translate(locale, 'catalog.school.examReview.examReview.trigger');
  const text_08aa67bbee2a = translate(locale, 'catalog.school.examReview.examReview.title');
  const text_d5b25400556e = translate(locale, 'catalog.school.examReview.examReview.description');
  const text_e689b082a308 = translate(locale, 'catalog.school.examReview.examReview.confirm');
  const text_94f6599576df = translate(
    locale,
    'catalog.school.examReview.examReview.descriptionVariant2',
  );
  const text_db44a1fe2fd1 = translate(locale, 'catalog.school.examReview.examReview.heading');
  const text_abefd1a02a01 = translate(
    locale,
    'catalog.school.examReview.examReview.descriptionVariant3',
  );
  const text_649c0357f354 = translate(
    locale,
    'catalog.school.examReview.examReview.headingVariant2',
  );
  const text_931d9d5a6b04 = translate(
    locale,
    'catalog.school.examReview.examReview.headingVariant3',
  );
  const text_149568c03aa5 = translate(
    locale,
    'catalog.school.examReview.examReview.descriptionVariant4',
  );
  const text_f5bf0241c376 = translate(locale, 'catalog.school.examTaking.studentExam.description');
  const text_bdce5ddbe1d3 = translate(locale, 'catalog.school.examTaking.studentExam.label');
  const text_af5d165eb42a = translate(
    locale,
    'catalog.school.examTaking.studentExam.descriptionVariant2',
  );
  const text_2c2981408a00 = translate(
    locale,
    'catalog.school.examTaking.studentExam.descriptionVariant3',
  );
  const text_f6d897a5e343 = translate(
    locale,
    'catalog.school.examTaking.studentExam.descriptionVariant4',
  );
  const text_974bdfc23e33 = translate(
    locale,
    'catalog.school.examTaking.studentExam.labelVariant2',
  );
  const text_135af069de25 = translate(locale, 'catalog.school.examTaking.pastExam.title');
  const text_4ccea8691b55 = translate(locale, 'catalog.school.examTaking.pastExam.label');
  const text_d6a19d2e814a = translate(locale, 'catalog.school.examTaking.pastExam.description');
  const text_95ff5b1021e8 = translate(locale, 'catalog.school.examTaking.pastExam.labelVariant2');
  const text_5abb68cbb3ee = translate(
    locale,
    'catalog.school.examTaking.pastExam.descriptionVariant2',
  );
  const text_23d5cbc3c0e0 = translate(
    locale,
    'catalog.school.examTaking.pastExam.descriptionVariant3',
  );
  const text_5c2e40bca3fb = translate(
    locale,
    'catalog.school.examTaking.pastExam.descriptionVariant4',
  );
  const text_003f88cafd19 = translate(locale, 'catalog.school.examTaking.examAttempt.heading');
  const text_2a9639fad252 = translate(locale, 'catalog.school.examTaking.examAttempt.ariaLabel');
  const text_260462be74d1 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.ariaLabelVariant2',
  );
  const text_05323c282dc5 = translate(locale, 'catalog.school.examTaking.examAttempt.hint');
  const text_b90491b0d105 = translate(locale, 'catalog.school.examTaking.examAttempt.label');
  const format_63f311d97e40 = (value0: unknown, value1: unknown) =>
    translate(locale, 'catalog.school.examTaking.examAttempt.labelVariant2', {
      value0: String(value0),
      value1: String(value1),
    });
  const text_1dfb2d843a4b = translate(
    locale,
    'catalog.school.examTaking.examAttempt.labelVariant3',
  );
  const text_1e55b02eb966 = translate(locale, 'catalog.school.examTaking.examAttempt.description');
  const text_b3bf53045bdc = translate(
    locale,
    'catalog.school.examTaking.examAttempt.descriptionVariant2',
  );
  const text_eb7524c89b59 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.descriptionVariant3',
  );
  const text_0368f96b438f = translate(
    locale,
    'catalog.school.examTaking.examAttempt.labelVariant4',
  );
  const text_cb2f84efe820 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.labelVariant5',
  );
  const text_e4bc4f41bf23 = translate(locale, 'catalog.school.examTaking.examAttempt.onClick');
  const text_3c4e01e958ec = translate(
    locale,
    'catalog.school.examTaking.examAttempt.labelVariant6',
  );
  const text_ada70c7f74e9 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.descriptionVariant4',
  );
  const text_1fa88a22344c = translate(
    locale,
    'catalog.school.examTaking.examAttempt.descriptionVariant5',
  );
  const text_c29fedbad608 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.labelVariant7',
  );
  const text_e7fd700f0cb0 = translate(locale, 'catalog.school.examTaking.examAttempt.hintVariant2');
  const text_7b83fe622ee7 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.labelVariant8',
  );
  const text_64ebb8942651 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.descriptionVariant6',
  );
  const text_d1decdf85c3b = translate(
    locale,
    'catalog.school.examTaking.examAttempt.descriptionVariant7',
  );
  const text_c7936aa549f3 = translate(locale, 'catalog.school.examTaking.examAttempt.hintVariant3');
  const text_d0c32833d55f = translate(
    locale,
    'catalog.school.examTaking.examAttempt.descriptionVariant8',
  );
  const text_887583bed820 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.labelVariant9',
  );
  const text_9e3a00bd25d6 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.labelVariant10',
  );
  const text_b000b2b3ef87 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.labelVariant11',
  );
  const text_37f16de1385c = translate(
    locale,
    'catalog.school.examTaking.examAttempt.ariaLabelVariant3',
  );
  const text_cf2bfba20bfc = translate(
    locale,
    'catalog.school.examTaking.examAttempt.descriptionVariant9',
  );
  const text_17e99e000a84 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.ariaLabelVariant4',
  );
  const text_431772a570a9 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.ariaLabelVariant5',
  );
  const format_21050785023d = (value0: unknown, value1: unknown) =>
    translate(locale, 'catalog.school.examTaking.examAttempt.ariaLabelVariant6', {
      value0: String(value0),
      value1: String(value1),
    });
  const text_698330b28e93 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.headingVariant2',
  );
  const text_ec6cacb8d486 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.descriptionVariant10',
  );
  const text_7e8130682096 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.descriptionVariant11',
  );
  const text_3613801e807e = translate(
    locale,
    'catalog.school.examTaking.examAttempt.labelVariant12',
  );
  const text_906e0c72a3b4 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.labelVariant13',
  );
  const text_2dd10ba71f63 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.labelVariant14',
  );
  const text_8904de0bfc67 = translate(
    locale,
    'catalog.school.examTaking.examAttempt.labelVariant15',
  );
  const text_8b4c29b1f0f6 = translate(locale, 'catalog.school.examTaking.examQuestion.description');
  const text_31e133b70dc2 = translate(locale, 'catalog.school.examTaking.examQuestion.label');
  const text_59ca5495819c = translate(locale, 'catalog.school.examTaking.examQuestion.placeholder');
  const text_0861b9a398f9 = translate(
    locale,
    'catalog.school.examTaking.examQuestion.labelVariant2',
  );
  const text_16009dd36439 = translate(
    locale,
    'catalog.school.examTaking.examQuestion.labelVariant3',
  );
  const text_7ed2fc6e7f87 = translate(
    locale,
    'catalog.school.examTaking.examQuestion.labelVariant4',
  );
  const text_a54c150e64e9 = translate(
    locale,
    'catalog.school.examTaking.examQuestion.descriptionVariant2',
  );
  const text_484e7e05f519 = translate(locale, 'catalog.school.exams.learnerExams.description');
  const text_36167d33608a = translate(locale, 'catalog.school.exams.learnerExams.label');
  const text_e4f0b64f490d = translate(locale, 'catalog.school.exams.learnerExams.option');
  const text_1fb335d2caf7 = translate(
    locale,
    'catalog.school.exams.learnerExams.descriptionVariant2',
  );
  const text_41b23f4e8fe0 = translate(
    locale,
    'catalog.school.examDiscovery.examDiscovery.ariaLabel',
  );
  const text_14ec971a7899 = translate(locale, 'catalog.school.exams.learnerExams.ariaLabel');
  const text_dfe5265ec744 = translate(locale, 'catalog.school.examDiscovery.examDiscovery.label');
  const text_f37ccc1e3278 = translate(locale, 'catalog.school.exams.learnerExams.labelVariant2');
  const text_ccb46171db2d = translate(locale, 'catalog.school.exams.learnerExams.title');
  const text_5bdcd0107bdf = translate(
    locale,
    'catalog.school.exams.learnerExams.descriptionVariant3',
  );
  const text_b4e81abb82c3 = translate(
    locale,
    'catalog.school.exams.learnerExams.descriptionVariant4',
  );
  const text_8125ff1a95fa = translate(locale, 'catalog.school.exams.examEditor.description');
  const text_a6fc13e9473b = translate(locale, 'catalog.school.exams.examEditor.label');
  const text_e109aef32077 = translate(locale, 'catalog.school.exams.examEditor.labelVariant2');
  const text_795a6fe29020 = translate(locale, 'catalog.school.exams.examEditor.ariaLabel');
  const text_46c49ce8a96c = translate(
    locale,
    'catalog.school.exams.examEditor.descriptionVariant2',
  );
  const text_a75c8aa4206a = translate(locale, 'catalog.school.exams.examEditor.title');
  const text_36f2e5cc8da2 = translate(locale, 'catalog.school.examQuestionForm.questionMenu.label');
  const text_59612200f820 = translate(locale, 'catalog.school.exams.addQuestion.label');
  const text_6672f1a95acb = translate(locale, 'catalog.school.exams.addQuestion.labelVariant2');
  const text_ed2595d209e5 = translate(locale, 'catalog.school.exams.addQuestion.labelVariant3');
  const text_703606665166 = translate(locale, 'catalog.school.exams.addQuestion.fieldLabel');
  const text_aacb94b9f8cb = translate(
    locale,
    'catalog.school.examQuestionForm.examQuestionForm.label',
  );
  const text_3a731fae4981 = translate(locale, 'catalog.school.exams.addQuestion.labelVariant4');
  const text_3ec90e9522ae = translate(locale, 'catalog.school.examQuestionForm.typeLabel.label');
  const text_bf8629a7be63 = translate(
    locale,
    'catalog.school.examQuestionForm.typeLabel.labelVariant2',
  );
  const text_c1e5b4aacabd = translate(locale, 'catalog.school.exams.addQuestion.description');
  const text_5b0f84fa02d1 = translate(
    locale,
    'catalog.school.examQuestionForm.examQuestionForm.labelVariant2',
  );
  const text_93b036d10054 = translate(
    locale,
    'catalog.school.examQuestionForm.examQuestionForm.labelVariant3',
  );
  const text_92d381e9e27f = translate(
    locale,
    'catalog.school.examQuestionForm.examQuestionForm.labelVariant4',
  );
  const text_1ac128e79e40 = translate(
    locale,
    'catalog.school.examQuestionForm.examQuestionForm.labelVariant5',
  );
  const text_e974ebd76aac = translate(
    locale,
    'catalog.school.examQuestionForm.examQuestionForm.option',
  );
  const text_3366170495e9 = translate(locale, 'catalog.school.exams.addQuestion.labelVariant5');
  const text_15aa7009c6f2 = translate(locale, 'catalog.school.feed.schoolFeed.label');
  const text_5ebf6333e4cd = translate(locale, 'catalog.school.feed.schoolFeed.title');
  const text_7841d322609a = translate(locale, 'catalog.school.feed.schoolFeed.labelVariant2');
  const text_d0c8b7c92026 = translate(locale, 'catalog.school.feed.schoolFeed.description');
  const text_fbb3425cdeea = translate(locale, 'catalog.school.feed.schoolFeed.descriptionVariant2');
  const text_522e4acaf773 = translate(locale, 'catalog.school.feed.schoolFeed.descriptionVariant3');
  const text_4f96bdc2ea91 = translate(locale, 'catalog.school.feed.schoolFeed.titleVariant2');
  const text_d59bfca8883f = translate(locale, 'catalog.school.feed.schoolFeed.descriptionVariant4');
  const text_34e352a86527 = translate(locale, 'catalog.school.invitations.shared.all');
  const text_5c91e0906d2b = translate(locale, 'catalog.school.invitations.shared.pending');
  const text_522b5b16dc24 = translate(locale, 'catalog.school.invitations.shared.accepted');
  const text_112ea868a35b = translate(locale, 'catalog.school.invitations.shared.declined');
  const text_9b8c54ad174a = translate(locale, 'catalog.school.invitations.invitationsPage.title');
  const text_e3198594c669 = translate(
    locale,
    'catalog.school.invitations.invitationsPage.description',
  );
  const text_21c00a2ccfa2 = translate(
    locale,
    'catalog.school.invitations.invitationsPage.ariaLabel',
  );
  const text_d153e2c3035c = translate(
    locale,
    'catalog.school.invitations.invitationsPage.ariaLabelVariant2',
  );
  const text_d4b0fea5ef5e = translate(locale, 'catalog.school.invitations.invitationsPage.heading');
  const text_b3edaffbfcc7 = translate(locale, 'catalog.school.invitations.invitationsPage.label');
  const text_59825af86252 = translate(
    locale,
    'catalog.school.invitations.invitationsPage.descriptionVariant2',
  );
  const text_95cc4b7c9c91 = translate(
    locale,
    'catalog.school.invitations.invitationsPage.descriptionVariant3',
  );
  const text_d8500c556282 = translate(
    locale,
    'catalog.school.invitations.invitationsPage.labelVariant2',
  );
  const text_e287db188fec = translate(
    locale,
    'catalog.school.invitations.invitationCard.ariaLabel',
  );
  const text_52b5719c93bf = translate(
    locale,
    'catalog.school.invitations.invitationCard.description',
  );
  const text_d4add45dd348 = translate(
    locale,
    'catalog.school.invitations.invitationCard.descriptionVariant2',
  );
  const text_fbf138fe1b5a = translate(
    locale,
    'catalog.school.invitations.invitationCard.descriptionVariant3',
  );
  const text_7749ac890d07 = translate(
    locale,
    'catalog.school.invitations.invitationCard.labelVariant2',
  );
  const text_36a9f930995b = translate(
    locale,
    'catalog.school.invitations.invitationCard.labelVariant3',
  );
  const text_9a8ff9e33a79 = translate(
    locale,
    'catalog.school.invitations.invitationCard.descriptionVariant4',
  );
  const text_fe34977f1c1d = translate(
    locale,
    'catalog.school.invitations.invitationCard.descriptionVariant5',
  );
  const text_fc6edfd5cebe = translate(
    locale,
    'catalog.school.invitations.invitationCard.labelVariant4',
  );
  const text_b4f08dbb3ac5 = translate(
    locale,
    'catalog.school.invitations.invitationCard.labelVariant5',
  );
  const text_55e6bc158c7d = translate(
    locale,
    'catalog.school.invitations.invitationCard.descriptionVariant6',
  );
  const text_7c074caf8735 = translate(
    locale,
    'catalog.school.invitations.invitationCard.descriptionVariant7',
  );
  const text_f187d8d6bfc6 = translate(
    locale,
    'catalog.school.invitations.invitationCard.fieldLabel',
  );
  const text_0cd10f957b27 = translate(
    locale,
    'catalog.school.invitations.invitationCard.fieldLabelVariant2',
  );
  const text_89c9d5704210 = translate(
    locale,
    'catalog.school.invitations.invitationCard.labelVariant6',
  );
  const text_a403d91d1d93 = translate(locale, 'catalog.school.invitations.invitationCard.onClick');
  const text_60b03c070e6f = translate(
    locale,
    'catalog.school.invitations.invitationCard.labelVariant7',
  );
  const text_1e4beb165475 = translate(locale, 'catalog.school.learning.assignments.description');
  const text_12930efb22f3 = translate(
    locale,
    'catalog.school.learning.assignments.descriptionVariant2',
  );
  const text_66eea532efc0 = translate(locale, 'catalog.school.learning.assignments.action');
  const text_c476f4996767 = translate(locale, 'catalog.school.learning.assignments.label');
  const text_64a80eb6ce5b = translate(locale, 'catalog.school.learning.assignments.option');
  const text_3a93670cd3c7 = translate(locale, 'catalog.school.learning.assignments.ariaLabel');
  const text_5cb8d6841586 = translate(locale, 'catalog.school.learning.assignments.title');
  const text_6ddab36198ac = translate(locale, 'catalog.school.learning.createAssignment.title');
  const text_f71501099cc4 = translate(
    locale,
    'catalog.school.learning.createAssignment.description',
  );
  const text_8dfc669046e4 = translate(locale, 'catalog.school.learning.createAssignment.heading');
  const text_6cac361a9d88 = translate(locale, 'catalog.school.learning.createAssignment.actions');
  const text_4d420238b323 = translate(locale, 'catalog.school.learning.assignmentDetail.heading');
  const text_3b74a41eb771 = translate(
    locale,
    'catalog.school.learning.assignmentDetail.headingVariant2',
  );
  const text_6475ed5d6ade = translate(locale, 'catalog.school.learning.assignmentDetail.label');
  const text_185168f80806 = translate(
    locale,
    'catalog.school.learning.assignmentDetail.headingVariant3',
  );
  const text_2ea16ced02c4 = translate(
    locale,
    'catalog.school.learning.assignmentDetail.labelVariant2',
  );
  const text_73b4dad6356e = translate(
    locale,
    'catalog.school.learning.assignmentDetail.labelVariant3',
  );
  const text_e443a9f2c748 = translate(locale, 'catalog.school.learning.teacherLearners.title');
  const text_5e21cda4898b = translate(
    locale,
    'catalog.school.learning.teacherLearners.description',
  );
  const text_1cab39a10925 = translate(
    locale,
    'catalog.school.learning.teacherLearners.descriptionVariant2',
  );
  const text_87479d632cb0 = translate(
    locale,
    'catalog.school.learning.teacherLearners.labelVariant2',
  );
  const text_2b9d6b6b7916 = translate(
    locale,
    'catalog.school.learning.teacherLearners.labelVariant3',
  );
  const text_ad09745dadec = translate(
    locale,
    'catalog.school.learning.teacherLearners.labelVariant4',
  );
  const text_0f71dc23b496 = translate(
    locale,
    'catalog.school.learning.teacherLearners.titleVariant2',
  );
  const text_968ea718e159 = translate(
    locale,
    'catalog.school.lessonAttachments.lessonAttachmentEditor.label',
  );
  const text_ab79179420ee = translate(
    locale,
    'catalog.school.lessonAttachments.lessonAttachmentEditor.labelVariant2',
  );
  const text_fbfd46e53247 = translate(
    locale,
    'catalog.school.lessonAttachments.lessonAttachmentEditor.hint',
  );
  const text_1bf987f717ef = translate(
    locale,
    'catalog.school.lessonAttachments.lessonAttachmentEditor.hintVariant2',
  );
  const text_e06356df9cbf = translate(
    locale,
    'catalog.school.lessonAttachments.lessonAttachmentEditor.labelVariant3',
  );
  const text_b4ad4b31d4f7 = translate(
    locale,
    'catalog.school.lessonAttachments.lessonAttachmentEditor.labelVariant4',
  );
  const text_b5aeb593a9f9 = translate(
    locale,
    'catalog.school.lessonAttachments.lessonAttachmentEditor.ariaLabel',
  );
  const text_ab2b2b678ccc = translate(
    locale,
    'catalog.school.lessonAttachments.lessonAttachmentEditor.description',
  );
  const text_c93466e60cc4 = translate(
    locale,
    'catalog.school.lessonAttachments.lessonAttachmentEditor.descriptionVariant2',
  );
  const text_596683be71f8 = translate(locale, 'catalog.school.lessons.resourcesClasses.title');
  const text_2aea2dc372bf = translate(
    locale,
    'catalog.school.lessons.resourcesClasses.description',
  );
  const text_b3d98309e169 = translate(
    locale,
    'catalog.school.lessons.resourcesClasses.titleVariant2',
  );
  const text_cd953dadaced = translate(locale, 'catalog.school.lessons.resourcesClasses.ariaLabel');
  const text_1fe9a8f47a21 = translate(locale, 'catalog.school.lessons.classLessons.action');
  const text_ab0182186a14 = translate(locale, 'catalog.school.lessons.classLessons.label');
  const text_b2bae9b56399 = translate(locale, 'catalog.school.lessons.classLessons.title');
  const text_4038de890cd2 = translate(locale, 'catalog.school.lessons.classLessons.description');
  const text_b2e65fbf129d = translate(
    locale,
    'catalog.school.lessons.classLessons.descriptionVariant2',
  );
  const text_0f5761aef3d3 = translate(locale, 'catalog.school.lessons.classLessons.ariaLabel');
  const text_9b8c98558df1 = translate(locale, 'catalog.school.lessons.classLessons.labelVariant2');
  const text_d14bfeb0a316 = translate(locale, 'catalog.school.lessons.lessonDetail.title');
  const text_2c00c0223035 = translate(locale, 'catalog.school.lessons.lessonDetail.heading');
  const text_bc7a8f5bd5c0 = translate(locale, 'catalog.school.lessons.lessonDetail.label');
  const text_a842a0ba8b1d = translate(locale, 'catalog.school.lessons.lessonDetail.labelVariant2');
  const text_631a55a22187 = translate(locale, 'catalog.school.lessons.lessonDetail.labelVariant3');
  const text_3dd42711b07e = translate(locale, 'catalog.school.lessons.lessonDetail.description');
  const text_d26be2999a35 = translate(locale, 'catalog.school.lessonDownload.lessonDownload.label');
  const text_854cc29ee49a = translate(
    locale,
    'catalog.school.lessonDownload.lessonDownload.ariaLabel',
  );
  const text_083a698e8bdd = translate(locale, 'catalog.school.lessons.lessonEditor.heading');
  const text_31929c77bbbc = translate(locale, 'catalog.school.lessons.lessonEditor.actions');
  const text_c7be60663550 = translate(locale, 'catalog.resources.catalog.resolvedSource.label');
  const text_d1e71009180d = translate(locale, 'catalog.school.lessons.lessonEditor.label');
  const text_ea1397131af1 = translate(
    locale,
    'catalog.school.managerClassCards.managerClassRow.ariaLabel',
  );
  const text_8a4c6b93d372 = translate(locale, 'catalog.school.managerClass.shared.label');
  const text_bbdeb1d752d0 = translate(locale, 'catalog.school.managerClass.shared.labelVariant2');
  const text_8a36678b886f = translate(locale, 'catalog.school.managerClass.shared.labelVariant3');
  const text_3e76be8bc98c = translate(locale, 'catalog.school.managerClass.shared.labelVariant4');
  const format_3f95b308e154 = (
    value0: unknown,
    value1: unknown,
    value2: unknown,
    value3: unknown,
  ) =>
    translate(locale, 'catalog.school.managerClass.managerClass.description', {
      value0: String(value0),
      value1: String(value1),
      value2: String(value2),
      value3: String(value3),
    });
  const text_51a19c9825e6 = translate(locale, 'catalog.school.managerClass.managerClass.ariaLabel');
  const text_67d6351483d1 = translate(
    locale,
    'catalog.school.managerClass.managerClass.labelVariant2',
  );
  const text_63c576bd7637 = translate(
    locale,
    'catalog.school.managerClass.managerClass.ariaLabelVariant2',
  );
  const text_35e85a88a0fa = translate(
    locale,
    'catalog.school.managerClass.managerClass.labelVariant3',
  );
  const text_95aaae7b36b0 = translate(
    locale,
    'catalog.school.managerClass.managerClass.labelVariant4',
  );
  const text_e0b35522cbd0 = translate(
    locale,
    'catalog.school.managerClass.managerClass.labelVariant5',
  );
  const text_141ab31cbb75 = translate(
    locale,
    'catalog.school.managerInvitations.managerInvitations.title',
  );
  const text_69a24d13a391 = translate(
    locale,
    'catalog.school.managerInvitations.managerInvitations.subtitle',
  );
  const text_e61d50d522fa = translate(
    locale,
    'catalog.school.managerInvitations.managerInvitations.ariaLabel',
  );
  const text_afeb96c95c63 = translate(
    locale,
    'catalog.school.managerInvitations.managerInvitations.label',
  );
  const text_8987b66cfbc9 = translate(
    locale,
    'catalog.school.managerInvitations.managerInvitations.labelVariant2',
  );
  const text_48eb62b1b116 = translate(
    locale,
    'catalog.school.managerInvitations.managerInvitations.labelVariant3',
  );
  const text_c8522eec5d85 = translate(locale, 'catalog.school.managerReports.shared.label');
  const text_6f5f2828fcf2 = translate(locale, 'catalog.school.managerReports.shared.labelVariant2');
  const text_dc5de3fc6954 = translate(locale, 'catalog.school.managerReports.shared.labelVariant3');
  const text_2cbe62e265bd = translate(locale, 'catalog.school.managerReports.managerReports.title');
  const text_ce15f1346b55 = translate(
    locale,
    'catalog.school.managerReports.managerReports.subtitle',
  );
  const text_cbdfdaa8e710 = translate(
    locale,
    'catalog.school.managerReports.managerReports.ariaLabel',
  );
  const text_437fb367adf5 = translate(locale, 'catalog.school.managerReports.managerReports.label');
  const text_5314e6ad0a8f = translate(
    locale,
    'catalog.school.managerReports.managerReports.option',
  );
  const text_746a98fe61fd = translate(locale, 'catalog.school.managerReports.reportTable.title');
  const text_b68ff13bf161 = translate(
    locale,
    'catalog.school.managerReports.reportTable.description',
  );
  const text_25ae6cfe3ea0 = translate(
    locale,
    'catalog.school.managerReports.reportData.description',
  );
  const text_46a81f723a28 = translate(
    locale,
    'catalog.school.managerReports.reportData.columnsVariant4',
  );
  const text_2e939b293219 = translate(
    locale,
    'catalog.school.managerReports.reportData.columnsVariant5',
  );
  const text_bc2ae0bd2843 = translate(
    locale,
    'catalog.school.managerReports.reportData.columnsVariant6',
  );
  const text_0e85a9de7d6d = translate(
    locale,
    'catalog.school.managerReports.reportData.columnsVariant7',
  );
  const text_fc40112dcc6b = translate(
    locale,
    'catalog.school.managerReports.reportData.columnsVariant8',
  );
  const text_ce9a296bdb67 = translate(
    locale,
    'catalog.school.managerReports.reportData.columnsVariant9',
  );
  const text_cbf88cdc3070 = translate(
    locale,
    'catalog.school.managerReports.reportData.columnsVariant10',
  );
  const text_b119e3358137 = translate(
    locale,
    'catalog.school.managerReports.reportData.columnsVariant11',
  );
  const text_5392fc21c0d3 = translate(
    locale,
    'catalog.school.managerReports.reportData.columnsVariant12',
  );
  const text_5c5f6e089f42 = translate(
    locale,
    'catalog.school.managerReports.classPerformance.title',
  );
  const text_599bb8087251 = translate(
    locale,
    'catalog.school.managerReports.classPerformance.titleVariant2',
  );
  const text_8192485568dd = translate(
    locale,
    'catalog.school.managerReports.classPerformance.label',
  );
  const text_ab3e7cbab1a8 = translate(
    locale,
    'catalog.school.managerReports.classPerformance.labelVariant2',
  );
  const text_a1315a65ca38 = translate(
    locale,
    'catalog.school.managerReports.classPerformance.labelVariant3',
  );
  const text_917a63d23e58 = translate(
    locale,
    'catalog.school.managerReports.classPerformance.labelVariant4',
  );
  const text_b84635985b83 = translate(
    locale,
    'catalog.school.managerReports.classPerformance.labelVariant5',
  );
  const text_2999be99037f = translate(
    locale,
    'catalog.school.managerReports.classPerformance.labelVariant6',
  );
  const text_9ac2d07cb58e = translate(
    locale,
    'catalog.school.managerReports.classPerformance.description',
  );
  const text_3fce236a7ccd = translate(locale, 'catalog.school.manager.classes.labelVariant2');
  const text_535e99805ced = translate(
    locale,
    'catalog.school.managerClassCards.v4ClassList.ariaLabel',
  );
  const text_aca867e37332 = translate(locale, 'catalog.school.manager.classes.title');
  const text_bc49db330f23 = translate(locale, 'catalog.school.manager.classes.description');
  const text_b6f6538e49df = translate(locale, 'catalog.school.manager.enrollments.title');
  const text_2f6b3c84f920 = translate(locale, 'catalog.school.manager.enrollments.titleVariant2');
  const text_763022dc000f = translate(locale, 'catalog.school.manager.enrollments.titleVariant3');
  const text_fb368cca5abe = translate(locale, 'catalog.school.manager.enrollments.description');
  const text_836e8b88a455 = translate(locale, 'catalog.school.manager.guardians.title');
  const text_a8f7d5d341fb = translate(locale, 'catalog.school.manager.guardians.description');
  const text_4984b636db1a = translate(locale, 'catalog.school.manager.guardians.action');
  const text_4b50b911a4a4 = translate(locale, 'catalog.school.manager.guardians.titleVariant2');
  const text_b9c23f90e92a = translate(locale, 'catalog.school.manager.guardianRow.heading');
  const text_c9c2548db6d8 = translate(locale, 'catalog.school.manager.guardianRow.description');
  const text_7d11b416e34f = translate(locale, 'catalog.school.manager.guardianRow.reason');
  const text_50591f0957ee = translate(locale, 'catalog.school.manager.guardianRow.label');
  const text_94eb9f878b58 = translate(locale, 'catalog.school.manager.guardianRow.labelVariant2');
  const text_5fc6fc050d06 = translate(locale, 'catalog.school.manager.guardianRow.title');
  const text_67a07cf5da0e = translate(locale, 'catalog.school.manager.guardianRow.trigger');
  const text_e6a502d4ee2b = translate(locale, 'catalog.school.manager.guardianRow.confirm');
  const text_129858da9abc = translate(
    locale,
    'catalog.school.manager.guardianRow.descriptionVariant2',
  );
  const text_e00915ec36cf = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.description',
  );
  const text_b4adb9469c50 = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.label',
  );
  const text_e896842afe7b = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.menu',
  );
  const text_e40bbfa529e7 = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.menuVariant2',
  );
  const text_120de68a4876 = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.labelVariant2',
  );
  const text_65ede2372929 = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.labelVariant3',
  );
  const text_b3d6c9493f41 = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.hint',
  );
  const text_a7752b98a99b = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.title',
  );
  const text_e6abca191b09 = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.ariaLabelVariant2',
  );
  const text_cd049afa6984 = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.heading',
  );
  const text_2747228563a9 = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.descriptionVariant2',
  );
  const text_26906f613c15 = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.labelVariant4',
  );
  const text_a9562ef9a9c5 = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.labelVariant5',
  );
  const text_d8d6fdf5ca72 = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.labelVariant6',
  );
  const text_b48606a1eeac = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.actions',
  );
  const text_895f00b2273b = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.actionsVariant2',
  );
  const text_a91a0317a5d6 = translate(
    locale,
    'catalog.school.memberAssignment.classMemberAssignment.actionsVariant3',
  );
  const text_b765b14a3118 = translate(
    locale,
    'catalog.school.memberDirectory.shared.labelVariant2',
  );
  const text_2d821b70695a = translate(
    locale,
    'catalog.school.memberDirectory.shared.labelVariant3',
  );
  const text_894f57ecc265 = translate(
    locale,
    'catalog.school.memberDirectory.memberDirectory.ariaLabel',
  );
  const text_40fbc1ab0d10 = translate(
    locale,
    'catalog.school.memberDirectory.memberDirectory.ariaLabelVariant2',
  );
  const text_a144dcd7df31 = translate(
    locale,
    'catalog.school.memberDirectory.memberDirectory.labelVariant2',
  );
  const text_c8756c7737fc = translate(
    locale,
    'catalog.school.memberDirectory.memberDirectory.labelVariant3',
  );
  const text_77db9fa6328b = translate(
    locale,
    'catalog.school.memberDirectory.memberDirectory.ariaLabelVariant3',
  );
  const text_028c8faf7935 = translate(
    locale,
    'catalog.school.memberDirectory.memberDirectory.labelVariant4',
  );
  const text_c48516c2d4d1 = translate(
    locale,
    'catalog.school.memberDirectory.memberDirectory.labelVariant5',
  );
  const text_4108dae42908 = translate(
    locale,
    'catalog.school.memberDirectory.memberDirectory.labelVariant6',
  );
  const text_5d33f6812cd4 = translate(
    locale,
    'catalog.school.memberDirectory.memberDirectory.labelVariant7',
  );
  const text_18f6e427c723 = translate(
    locale,
    'catalog.school.memberDirectory.memberDirectory.labelVariant8',
  );
  const text_cefa283cd307 = translate(
    locale,
    'catalog.school.memberDirectory.memberDirectory.ariaLabelVariant4',
  );
  const text_895400e35aa6 = translate(
    locale,
    'catalog.school.memberDirectory.memberDirectory.labelVariant9',
  );
  const text_0ca10d7c79f2 = translate(
    locale,
    'catalog.school.memberDirectory.memberDirectory.labelVariant10',
  );
  const text_5e616c8620d1 = translate(
    locale,
    'catalog.school.memberDirectory.memberDirectory.title',
  );
  const text_3c1e3421fa35 = translate(
    locale,
    'catalog.school.memberDirectory.memberDirectory.description',
  );
  const text_376e9c9561e2 = translate(locale, 'catalog.school.officialSpaces.shared.ready');
  const text_7038382709a2 = translate(
    locale,
    'catalog.school.officialSpaces.shared.repairRequired',
  );
  const text_42fb54edaf34 = translate(locale, 'catalog.school.officialSpaces.officialSpaces.label');
  const text_cf55a848d0e2 = translate(
    locale,
    'catalog.school.officialSpaces.officialSpaces.labelVariant2',
  );
  const text_75b5481cd1a2 = translate(
    locale,
    'catalog.school.officialSpaces.officialSpaces.ariaLabel',
  );
  const text_12bdeb2febff = translate(
    locale,
    'catalog.school.officialSpaces.officialSpaces.description',
  );
  const text_26261794dfe5 = translate(locale, 'catalog.school.officialSpaces.officialSpaces.hint');
  const text_2e9c466baa88 = translate(
    locale,
    'catalog.school.officialSpaces.officialSpaces.hintVariant2',
  );
  const text_71d8ee4e0bc6 = translate(
    locale,
    'catalog.school.officialSpaces.officialSpaces.labelVariant3',
  );
  const text_8889e15c5832 = translate(
    locale,
    'catalog.school.officialSpaces.officialSpaces.labelVariant4',
  );
  const text_cf473a776359 = translate(
    locale,
    'catalog.school.officialSpaces.officialSpaces.labelVariant5',
  );
  const text_de5049310272 = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.heading',
  );
  const text_395ddde85cb3 = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.description',
  );
  const text_64ab8ca6f7d1 = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.descriptionVariant2',
  );
  const text_82f595491fa2 = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.title',
  );
  const text_e1eb98be1ea1 = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.trigger',
  );
  const text_0fec1a89d5a8 = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.confirm',
  );
  const text_20cd03b0aa71 = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.descriptionVariant3',
  );
  const text_8e7fc76e5ae0 = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.reason',
  );
  const text_05259033e1e7 = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.descriptionVariant4',
  );
  const text_e989f79e0442 = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.label',
  );
  const text_7c2cc959e773 = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.option',
  );
  const text_bebe8d1190be = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.labelVariant2',
  );
  const text_efca55591503 = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.labelVariant3',
  );
  const text_ac3aaa5781dc = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.labelVariant4',
  );
  const text_41ffba3860cf = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.labelVariant5',
  );
  const text_1bab9e2567d6 = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.descriptionVariant5',
  );
  const text_fcd23a2b1bd3 = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.labelVariant6',
  );
  const text_4de9dc5e06a0 = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.labelVariant7',
  );
  const text_1f8d39cd6328 = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.labelVariant8',
  );
  const text_1c5c1a8b7321 = translate(
    locale,
    'catalog.school.onboarding.guardianInvitationForm.labelVariant9',
  );
  const text_e4b1c0f12b56 = translate(locale, 'catalog.school.personRecords.people.ariaLabel');
  const text_e52c421dff2c = translate(locale, 'catalog.school.personRecords.people.label');
  const text_2b7ab2fd590c = translate(
    locale,
    'catalog.school.personRecords.people.ariaLabelVariant2',
  );
  const text_761e229676b7 = translate(locale, 'catalog.school.personRecords.people.heading');
  const text_5e535aba42de = translate(locale, 'catalog.school.personRecords.people.labelVariant2');
  const text_dd1b208f270b = translate(locale, 'catalog.school.personRecords.people.labelVariant3');
  const text_8ca78e1b4814 = translate(locale, 'catalog.school.personRecords.people.labelVariant4');
  const text_35c2efc6a99d = translate(locale, 'catalog.school.personRecords.people.labelVariant5');
  const text_68d976ba9e81 = translate(locale, 'catalog.school.personRecords.people.dataLabel');
  const text_c28daebcd3bf = translate(
    locale,
    'catalog.school.personRecords.people.dataLabelVariant2',
  );
  const text_490a4c57bf7a = translate(locale, 'catalog.school.personRecords.people.labelVariant6');
  const text_33547bc78c38 = translate(locale, 'catalog.school.personRecords.people.labelVariant7');
  const text_c49da5be84b7 = translate(locale, 'catalog.school.personRecords.people.title');
  const text_d22a20b5f223 = translate(locale, 'catalog.school.personRecords.people.description');
  const text_5fe4a18d76e9 = translate(locale, 'catalog.school.personRecords.personFormPage.title');
  const text_09de2f309ec3 = translate(
    locale,
    'catalog.school.personRecords.personFormPage.eyebrow',
  );
  const text_520b2ae78d67 = translate(
    locale,
    'catalog.school.personRecords.personDetailPage.title',
  );
  const text_803b2a679970 = translate(
    locale,
    'catalog.school.personRecords.existingPerson.description',
  );
  const text_7ff9b551cfbc = translate(
    locale,
    'catalog.school.personRecords.existingPerson.heading',
  );
  const text_86c185646c12 = translate(
    locale,
    'catalog.school.personRecords.existingPerson.labelVariant2',
  );
  const text_53437dbf427f = translate(
    locale,
    'catalog.school.personRecords.existingPerson.descriptionVariant2',
  );
  const text_808e1b11e334 = translate(
    locale,
    'catalog.school.personRecords.existingPerson.descriptionVariant3',
  );
  const text_678da4712ae9 = translate(
    locale,
    'catalog.school.personRecords.existingPerson.descriptionVariant4',
  );
  const text_1a4e5a33c6e7 = translate(
    locale,
    'catalog.school.personRecords.existingPerson.labelVariant3',
  );
  const text_9adbdd5ac00c = translate(
    locale,
    'catalog.school.personRecords.existingPerson.labelVariant4',
  );
  const text_53c9bf7c39f9 = translate(
    locale,
    'catalog.school.personRecords.existingPerson.labelVariant5',
  );
  const text_ac610f52cfdf = translate(locale, 'catalog.school.personRecords.personEditor.notice');
  const text_0c372fe12c90 = translate(locale, 'catalog.school.personRecords.personEditor.label');
  const text_97098199cc52 = translate(
    locale,
    'catalog.school.personRecords.personEditor.placeholder',
  );
  const text_e3f9741e73bf = translate(
    locale,
    'catalog.school.personRecords.personEditor.labelVariant2',
  );
  const text_c02ab0f896b2 = translate(
    locale,
    'catalog.school.personRecords.personEditor.placeholderVariant2',
  );
  const text_2b5b12046f6c = translate(
    locale,
    'catalog.school.publicationReceipt.publicationReceipt.description',
  );
  const text_ee6d219bd20f = translate(
    locale,
    'catalog.school.publicationReceipt.publicationReceipt.descriptionVariant2',
  );
  const text_be84e1c9d36f = translate(
    locale,
    'catalog.school.publicationReceipt.publicationReceipt.descriptionVariant3',
  );
  const text_3a487c73c31b = translate(
    locale,
    'catalog.school.publicationReceipt.publicationReceipt.descriptionVariant4',
  );
  const text_621141ef80a1 = translate(
    locale,
    'catalog.school.publicationReceipt.publicationReceipt.descriptionVariant5',
  );
  const text_2fdcd8a1bdba = translate(locale, 'catalog.school.schedule.schedule.title');
  const text_ba767b9a0d5e = translate(locale, 'catalog.school.schedule.schedule.ariaLabel');
  const text_e32082a4e12f = translate(locale, 'catalog.school.schedule.schedule.ariaLabelVariant2');
  const text_fcd0612e300b = translate(locale, 'catalog.school.schedule.schedule.label');
  const text_cf12b2fabd7e = translate(locale, 'catalog.school.schedule.schedule.labelVariant2');
  const text_4c6c8570d091 = translate(locale, 'catalog.school.schedule.schedule.ariaLabelVariant3');
  const text_be58b9137dd7 = translate(locale, 'catalog.school.schedule.schedule.description');
  const text_85454321f228 = translate(locale, 'catalog.school.schedule.schedule.ariaLabelVariant4');
  const text_d61ca8f948c8 = translate(locale, 'catalog.school.schedule.schedule.titleVariant2');
  const text_32ebb1abcc1c = translate(locale, 'catalog.school.schedule.schedule.labelVariant3');
  const text_ba5ec51d07a4 = translate(
    locale,
    'catalog.independent.classManagement.invitation.description',
  );
  const text_b1fa64d456bf = translate(locale, 'catalog.school.schedule.schedule.labelVariant4');
  const text_0ebd449a5ce9 = translate(locale, 'catalog.school.schedule.schedule.titleVariant3');
  const text_a2a9b91a28ef = translate(
    locale,
    'catalog.school.schedule.schedule.descriptionVariant2',
  );
  const text_65fe35f47116 = translate(
    locale,
    'catalog.school.searchModel.normalizeSchoolSearch.labelVariant2',
  );
  const text_c3f4bea9320d = translate(locale, 'catalog.school.search.schoolSearch.queryFn');
  const text_8e87c1832a1e = translate(
    locale,
    'catalog.school.parentWorkspace.parentWorkspace.ariaLabel',
  );
  const text_cd5cdd750175 = translate(locale, 'catalog.school.search.schoolSearch.label');
  const text_042fb068891a = translate(locale, 'catalog.school.search.schoolSearch.ariaLabel');
  const text_2b19287411ee = translate(locale, 'catalog.school.search.schoolSearch.description');
  const text_ecf4dfe1fb25 = translate(
    locale,
    'catalog.school.search.schoolSearch.descriptionVariant2',
  );
  const text_408dd141549d = translate(
    locale,
    'catalog.school.search.schoolSearch.descriptionVariant3',
  );
  const text_11735aabd336 = translate(locale, 'catalog.messages.richMessages.pollVoters.label');
  const text_a13e10143f9c = translate(
    locale,
    'catalog.school.search.schoolSearch.descriptionVariant4',
  );
  const text_b548ad60076f = translate(locale, 'catalog.school.search.schoolSearch.title');
  const text_e984dd22d5e3 = translate(
    locale,
    'catalog.school.search.schoolSearch.descriptionVariant5',
  );
  const text_04f471efe1c1 = translate(locale, 'catalog.school.sessionActions.sessionMenu.label');
  const text_e0d21ee48bbf = translate(
    locale,
    'catalog.school.sessionActions.sessionMenu.labelVariant2',
  );
  const text_7a68b6ab2d41 = translate(
    locale,
    'catalog.school.sessionActions.sessionMenu.labelVariant3',
  );
  const text_0435469ff2ca = translate(
    locale,
    'catalog.school.sessionActions.sessionCommandDialog.title',
  );
  const text_6afc863be80c = translate(locale, 'catalog.school.shared.run.label');
  const text_7506c95e2fd6 = translate(locale, 'catalog.school.shared.pager.label');
  const text_0319845ca603 = translate(locale, 'catalog.school.shared.toUtc.label');
  const text_9778ed17625c = translate(locale, 'catalog.school.submissionFiles.change.label');
  const text_e6375898a5b5 = translate(
    locale,
    'catalog.school.submissionFiles.change.labelVariant2',
  );
  const text_f1b5427c160c = translate(
    locale,
    'catalog.school.submissionFiles.change.labelVariant3',
  );
  const text_802918533a64 = translate(
    locale,
    'catalog.school.submissionFiles.submissionFiles.title',
  );
  const text_bd9a4d172538 = translate(
    locale,
    'catalog.school.submissionFiles.submissionFiles.fieldLabel',
  );
  const text_35cb5e51737d = translate(
    locale,
    'catalog.school.submissionFiles.submissionFiles.ariaLabel',
  );
  const text_ac916da78819 = translate(
    locale,
    'catalog.school.submissionFiles.submissionFiles.description',
  );
  const text_4748e6b9891c = translate(
    locale,
    'catalog.school.submissionFiles.submissionFiles.descriptionVariant2',
  );
  const text_1126b74c039f = translate(
    locale,
    'catalog.school.submissionFiles.submissionFiles.hint',
  );
  const text_324fedf3e688 = translate(
    locale,
    'catalog.school.submissionFiles.submissionFiles.hintVariant2',
  );
  const text_6bbd07a24946 = translate(
    locale,
    'catalog.school.submissionFiles.submissionFiles.label',
  );
  const text_f03f62ba4a5a = translate(
    locale,
    'catalog.school.submissionFiles.submissionFiles.labelVariant2',
  );
  const text_1cf79c5c02d8 = translate(
    locale,
    'catalog.school.submissionFiles.submissionFiles.descriptionVariant3',
  );
  const text_07aba39257cf = translate(
    locale,
    'catalog.school.submissionFiles.submissionFiles.descriptionVariant4',
  );
  const text_9e8687e29590 = translate(
    locale,
    'catalog.school.submissionFiles.submissionFiles.ariaLabelVariant2',
  );
  const text_a6419190d700 = translate(
    locale,
    'catalog.school.submissionFiles.submissionFiles.labelVariant3',
  );
  const text_9e0ab9989a34 = translate(locale, 'catalog.school.submissionFlow.submissionFlow.title');
  const text_9b6a410d2fd4 = translate(
    locale,
    'catalog.school.submissionFlow.submissionFlow.titleVariant2',
  );
  const text_e9579f397088 = translate(
    locale,
    'catalog.school.submissionFlow.submissionFlow.titleVariant3',
  );
  const text_42c85a968ff2 = translate(locale, 'catalog.school.submissionFlow.ownSubmission.label');
  const text_a92abd249599 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.title',
  );
  const text_db45f95e898b = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.heading',
  );
  const text_911bee269a92 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.descriptionVariant2',
  );
  const text_9160be1d11fd = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.descriptionVariant3',
  );
  const text_7b938dd0baa1 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.descriptionVariant4',
  );
  const text_bd904ba4e9f5 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.titleVariant2',
  );
  const text_9560630f8636 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.labelVariant2',
  );
  const text_fdda4c37fb68 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.descriptionVariant5',
  );
  const text_f863f1753616 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.ariaLabel',
  );
  const text_08ca6c6d28a0 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.labelVariant3',
  );
  const text_8315dc440d8b = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.labelVariant4',
  );
  const text_db72fa383443 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.labelVariant5',
  );
  const text_de52acd1c81a = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.headingVariant2',
  );
  const text_268a03f27704 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.descriptionVariant6',
  );
  const text_384ce99126d0 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.labelVariant6',
  );
  const text_06746a73b060 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.labelVariant7',
  );
  const text_3377c18a0960 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.labelVariant8',
  );
  const text_2f5412466e47 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.labelVariant9',
  );
  const text_9d50c961e634 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.descriptionVariant7',
  );
  const text_c40f664ec596 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.descriptionVariant8',
  );
  const text_eb751dedb61d = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.descriptionVariant9',
  );
  const text_c524c2bf4099 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.descriptionVariant10',
  );
  const text_6f26079ce668 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.descriptionVariant11',
  );
  const text_765ece4bf409 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.labelVariant10',
  );
  const text_1d97dfd8b2fc = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.labelVariant11',
  );
  const text_f6a1f07de0a0 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.labelVariant12',
  );
  const text_a386b4b3f356 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.ariaLabelVariant2',
  );
  const text_7b00ccc5488b = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.headingVariant3',
  );
  const text_b65a1b4e036c = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.labelVariant13',
  );
  const text_71e6f07218a9 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.labelVariant14',
  );
  const text_a432b50514c8 = translate(
    locale,
    'catalog.school.submissionFlow.submissionEditor.descriptionVariant12',
  );
  const text_7647e0a413cb = translate(
    locale,
    'catalog.school.learning.assignmentDetail.headingVariant4',
  );
  const text_f5687ebf71ed = translate(
    locale,
    'catalog.school.submissionFlow.assignmentBrief.description',
  );
  const text_c4e5cf604afe = translate(locale, 'catalog.school.workflow.workflowPage.label');
  const text_aee307f783b6 = translate(
    locale,
    'catalog.school.workflow.classWorkflowGate.description',
  );
  const text_78d0088bdedd = translate(
    locale,
    'catalog.school.workflow.workflowDraftConflict.description',
  );
  const text_35a1c9b683d8 = translate(
    locale,
    'catalog.school.workflow.workflowDraftConflict.title',
  );
  const text_363bc802fb51 = translate(
    locale,
    'catalog.school.workflow.workflowDraftConflict.trigger',
  );
  const text_c36e75eccc66 = translate(
    locale,
    'catalog.school.workflow.workflowDraftConflict.confirm',
  );
  const text_883fc794a5da = translate(
    locale,
    'catalog.school.workflow.workflowDraftConflict.descriptionVariant2',
  );
  const text_796a59104e57 = translate(locale, 'catalog.school.workflow.workflowForm.label');
  const text_4a9a328e6b5b = translate(locale, 'catalog.school.workflow.workflowForm.actions');
  const text_5b1d3659c3d8 = translate(locale, 'catalog.account.securityDevices.revoke.label');
  const text_bcdc391af4f9 = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.title',
  );
  const text_c7645d8f947c = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.heading',
  );
  const text_d03ca0340b3d = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.description',
  );
  const text_012b8e7bb3b3 = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.label',
  );
  const text_975d46ff5255 = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.hint',
  );
  const text_ea0c56a7535c = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.labelVariant2',
  );
  const text_f307f4a9a432 = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.ariaLabelVariant2',
  );
  const text_1b292af7dfa0 = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.labelVariant3',
  );
  const text_5856d67fad0a = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.labelVariant4',
  );
  const text_ac852c2d9d64 = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.labelVariant5',
  );
  const text_989d2fe946b8 = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.trigger',
  );
  const text_2ddbb4f12b8f = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.titleVariant2',
  );
  const text_d6e7c047c656 = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.descriptionVariant2',
  );
  const text_1706ef5d00c1 = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.triggerVariant2',
  );
  const text_c074ded08bf3 = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.titleVariant3',
  );
  const text_a7973bda076f = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.descriptionVariant3',
  );
  const format_9ca356a23f7a = (value0: unknown) =>
    translate(locale, 'catalog.account.securityDevices.securityDevices.descriptionVariant4', {
      value0: String(value0),
    });
  const text_b1c8d490edb2 = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.confirm',
  );
  const text_f2415eaf96f4 = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.titleVariant4',
  );
  const text_99bab8fc872f = translate(
    locale,
    'catalog.account.securityDevices.securityDevices.titleVariant5',
  );
  const text_38e1bb39e307 = translate(
    locale,
    'catalog.account.securityDevices.sessionOverview.title',
  );
  const text_d555aaf8e0a0 = translate(
    locale,
    'catalog.account.securityDevices.sessionOverview.description',
  );
  const text_a0fa8bc3a1ab = translate(
    locale,
    'catalog.account.securityDevices.sessionOverview.confirm',
  );
  const text_11a1d93d127f = translate(
    locale,
    'catalog.account.settings.appearanceSettings.heading',
  );
  const text_88619bd1891f = translate(locale, 'catalog.account.settings.appearanceSettings.label');
  const text_be9fd3bd1ba1 = translate(locale, 'catalog.account.settings.appearanceSettings.title');
  const text_9a0be82749f7 = translate(
    locale,
    'catalog.account.settings.appearanceSettings.titleVariant2',
  );
  const text_dd307ff5e667 = translate(
    locale,
    'catalog.account.shell.personalShellContent.labelVariant2',
  );
  const text_9aaef6f3e9c3 = translate(
    locale,
    'catalog.account.shell.personalShellContent.labelVariant3',
  );
  const text_33f4cefcfd71 = translate(
    locale,
    'catalog.account.shell.personalShellContent.labelVariant4',
  );
  const text_7c61d113156b = translate(
    locale,
    'catalog.independent.connected.extracurricularHome.labelVariant7',
  );
  const text_049e4c61b067 = translate(
    locale,
    'catalog.navigation.appNavigation.appNavigation.ariaLabel',
  );
  const text_05508133d927 = translate(
    locale,
    'catalog.account.shell.personalShellContent.labelVariant5',
  );
  const text_e357d20c5ae7 = translate(locale, 'catalog.account.scene.v5Scene.ariaLabelVariant2');
  const text_4fdfc489ee16 = translate(
    locale,
    'catalog.account.shell.personalShellContent.ariaLabel',
  );
  const text_6eccd825a0c4 = translate(
    locale,
    'catalog.account.shell.personalShellContent.ariaLabelVariant2',
  );
  const text_1313fa70e766 = translate(
    locale,
    'catalog.account.shell.personalShellContent.ariaLabelVariant3',
  );
  const text_ea58c94d0d26 = translate(
    locale,
    'catalog.account.shell.personalShellContent.ariaLabelVariant4',
  );
  const text_8dfd6e9f41b6 = translate(locale, 'catalog.resources.model.shared.library');
  const text_28867895dae8 = translate(locale, 'catalog.resources.catalog.sourceCatalog.option');
  const text_76263ba743f2 = translate(locale, 'catalog.resources.catalog.sourceCatalog.title');
  const text_390a9cb6ef20 = translate(locale, 'catalog.resources.catalog.sourceCatalog.ariaLabel');
  const text_c7ffe2197db2 = translate(
    locale,
    'catalog.resources.catalog.sourceCatalog.ariaLabelVariant2',
  );
  const text_8cc9dcd7a18e = translate(
    locale,
    'catalog.resources.catalog.sourceCatalog.placeholder',
  );
  const text_be51a88d392d = translate(
    locale,
    'catalog.resources.catalog.sourceCatalog.ariaLabelVariant3',
  );
  const text_dab8b743e1f2 = translate(locale, 'catalog.resources.catalog.sourceCatalog.fieldLabel');
  const text_5a1c9deed686 = translate(
    locale,
    'catalog.resources.catalog.sourceCatalog.labelVariant3',
  );
  const text_3043b5ecb0c3 = translate(
    locale,
    'catalog.resources.catalog.sourceCatalog.ariaLabelVariant4',
  );
  const text_3b83b26abcf0 = translate(
    locale,
    'catalog.resources.catalog.sourceCatalog.titleVariant2',
  );
  const text_d00189e07062 = translate(
    locale,
    'catalog.resources.catalog.sourceCatalog.titleVariant3',
  );
  const text_638b8573191f = translate(locale, 'catalog.resources.catalog.sourceFrame.subtitle');
  const text_530d0a0f20e9 = translate(locale, 'catalog.resources.catalog.sourceStatus.description');
  const text_45822f54a0d0 = translate(
    locale,
    'catalog.independent.classManagement.invitation.descriptionVariant2',
  );
  const text_f7b3cdaee0a4 = translate(locale, 'catalog.resources.catalog.sourceSummary.label');
  const text_b4ea75ad2e71 = translate(locale, 'catalog.resources.catalog.sourceUpload.label');
  const text_1fa2b828a69e = translate(
    locale,
    'catalog.resources.catalog.sourceUpload.labelVariant2',
  );
  const text_6b5fcc9a7cd5 = translate(locale, 'catalog.resources.catalog.sourceUpload.ariaLabel');
  const text_b7e453cfcea7 = translate(locale, 'catalog.resources.catalog.sourceUpload.description');
  const text_e3a6d4896346 = translate(locale, 'catalog.resources.catalog.sourceUpload.fieldLabel');
  const text_5e89fc890d9e = translate(
    locale,
    'catalog.resources.catalog.sourceUpload.fieldLabelVariant2',
  );
  const text_a69eb3885a5b = translate(
    locale,
    'catalog.resources.catalog.sourceUpload.fieldLabelVariant3',
  );
  const text_dc267e54e1df = translate(
    locale,
    'catalog.resources.catalog.sourceUpload.fieldLabelVariant4',
  );
  const text_db42134fccc6 = translate(
    locale,
    'catalog.resources.catalog.sourceUpload.descriptionVariant2',
  );
  const text_10312842c4e7 = translate(
    locale,
    'catalog.resources.catalog.sourceUpload.descriptionVariant3',
  );
  const text_9cf6d41e477e = translate(
    locale,
    'catalog.resources.catalog.sourceUpload.descriptionVariant4',
  );
  const text_e3963cf48bc3 = translate(locale, 'catalog.resources.catalog.sourceUpload.title');
  const text_1ae4d3eba9ba = translate(locale, 'catalog.resources.catalog.sourceUpload.trigger');
  const text_9efe7df540e7 = translate(
    locale,
    'catalog.resources.catalog.sourceUpload.descriptionVariant5',
  );
  const text_3f86e11c3190 = translate(
    locale,
    'catalog.resources.catalog.sourceUpload.labelVariant3',
  );
  const text_2ec5f09bb601 = translate(
    locale,
    'catalog.resources.catalog.sourceUpload.labelVariant4',
  );
  const text_6037c81e20c1 = translate(
    locale,
    'catalog.resources.catalog.sourceUpload.labelVariant5',
  );
  const text_914c38333ec6 = translate(
    locale,
    'catalog.resources.catalog.sourceUpload.labelVariant6',
  );
  const text_a1b4ad75b5a1 = translate(locale, 'catalog.resources.catalog.accept.label');
  const text_c1a1a454512d = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.labelVariant2',
  );
  const text_a94b0a08c898 = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.fileValidated',
  );
  const text_93865396d0f0 = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.reviewRequired',
  );
  const text_1d51178c62a6 = translate(locale, 'catalog.resources.catalog.resolvedSource.rejected');
  const text_5eb3967bfb0e = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.labelVariant3',
  );
  const text_b215b3cdccd3 = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.notRequested',
  );
  const text_7f201a60b34b = translate(locale, 'catalog.resources.catalog.resolvedSource.pending');
  const text_a7659ef6327d = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.labelVariant4',
  );
  const text_63298350bfb1 = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.labelVariant5',
  );
  const text_059af5880dc1 = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.description',
  );
  const text_195904575930 = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.labelVariant6',
  );
  const text_70050e6de11c = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.descriptionVariant2',
  );
  const text_3ac20a5871e1 = translate(locale, 'catalog.resources.catalog.sourceDetail.menu');
  const text_8d637ce68405 = translate(locale, 'catalog.resources.catalog.resolvedSource.heading');
  const text_4aed2158ed57 = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.fieldLabel',
  );
  const text_3fb8ed5c09ec = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.fieldLabelVariant2',
  );
  const text_3e94e3d48de6 = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.fieldLabelVariant3',
  );
  const text_8cd1e858041b = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.descriptionVariant3',
  );
  const text_85d9aa97ab20 = translate(locale, 'catalog.resources.catalog.resolvedSource.onClick');
  const text_3e6fbac4aaf0 = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.labelVariant7',
  );
  const text_e91f86d68e00 = translate(locale, 'catalog.resources.catalog.resolvedSource.trigger');
  const text_fe1f0c9b6301 = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.descriptionVariant4',
  );
  const text_28962a621bca = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.triggerVariant2',
  );
  const text_e5a46d20e71d = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.descriptionVariant5',
  );
  const text_25634673d188 = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.triggerVariant3',
  );
  const text_113ab0e555a2 = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.triggerVariant4',
  );
  const text_a1aa9c6ac26b = translate(locale, 'catalog.resources.catalog.resolvedSource.title');
  const text_7c12d530db7d = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.descriptionVariant6',
  );
  const text_5e10fc66488f = translate(locale, 'catalog.resources.model.sourceReadiness.title');
  const text_86add7acc8b6 = translate(locale, 'catalog.resources.model.preflightMessage.label');
  const text_c72e1757d1e6 = translate(
    locale,
    'catalog.resources.model.preflightMessage.labelVariant2',
  );
  const text_a4a0809f295d = translate(
    locale,
    'catalog.resources.model.preflightMessage.labelVariant3',
  );
  const text_c4e5e84cee8d = translate(locale, 'catalog.account.statusLabels.shared.unverified');
  const text_09d532dc89b6 = translate(locale, 'catalog.account.statusLabels.shared.verified');
  const text_4f7ffccf7e7d = translate(locale, 'catalog.account.statusLabels.shared.conflict');
  const text_53e6049febad = translate(locale, 'catalog.account.statusLabels.shared.unknown');
  const text_6061ba58845e = translate(locale, 'catalog.account.statusLabels.shared.minor');
  const text_5b90087ef961 = translate(locale, 'catalog.account.statusLabels.shared.adult');
  const text_6f41c3160dce = translate(locale, 'catalog.account.statusLabels.shared.none');
  const text_712e7c54338d = translate(
    locale,
    'catalog.account.statusLabels.shared.verificationRequired',
  );
  const text_42cad11a8844 = translate(
    locale,
    'catalog.account.statusLabels.shared.profileCompletionRequired',
  );
  const text_25c400b0f133 = translate(
    locale,
    'catalog.account.statusLabels.shared.verificationConflictResolutionRequired',
  );
  const text_b7da574dc0b7 = translate(
    locale,
    'catalog.account.statusLabels.shared.messagingRestrictionActive',
  );
  const text_38adbb3eb81b = translate(
    locale,
    'catalog.account.statusLabels.shared.selectPersonalWorkspace',
  );
  const text_d1a91d934e1c = translate(locale, 'catalog.account.theme.changeTheme.label');
  const text_2c65dfd06215 = translate(
    locale,
    'catalog.account.workspaces.workspaceVisibilityNotice.description',
  );
  const text_634d86f0abd3 = translate(locale, 'catalog.account.installHelp.installHelp.title');
  const text_214e55f2c675 = translate(
    locale,
    'catalog.account.installHelp.installHelp.description',
  );
  const text_df4631c953f0 = translate(locale, 'catalog.account.installHelp.installHelp.label');
  const text_524bf92925b0 = translate(
    locale,
    'catalog.account.installHelp.installHelp.descriptionVariant2',
  );
  const text_da8675308c3f = translate(
    locale,
    'catalog.account.installHelp.installHelp.labelVariant2',
  );
  const text_921b0b990ebd = translate(
    locale,
    'catalog.account.installHelp.installHelp.descriptionVariant3',
  );
  const text_8c7d9b94c4ce = translate(
    locale,
    'catalog.account.installHelp.installHelp.descriptionVariant4',
  );
  const text_a26d8fb684dc = translate(locale, 'catalog.account.install.installPanel.description');
  const text_59e64a5b7f77 = translate(
    locale,
    'catalog.account.install.installPanel.descriptionVariant2',
  );
  const text_25b10b0d03ba = translate(locale, 'catalog.account.install.installPanel.label');
  const text_637e02c8cc87 = translate(
    locale,
    'catalog.account.install.installPanel.descriptionVariant3',
  );
  const text_49a81da8ae60 = translate(
    locale,
    'catalog.account.install.installPanel.descriptionVariant4',
  );
  const text_c3fd8e948061 = translate(
    locale,
    'catalog.assistant.connectedAssistant.assistantWorkspace.ariaLabel',
  );
  const text_a3dd80a69e93 = translate(
    locale,
    'catalog.assistant.connectedAssistant.assistantWorkspace.ariaLabelVariant2',
  );
  const text_f40112f83ec9 = translate(
    locale,
    'catalog.account.connectedProfile.referenceProfile.description',
  );
  const text_4c1f73ed8563 = translate(locale, 'catalog.school.feed.schoolFeed.labelVariant3');
  const text_a2af9c4ab7db = translate(
    locale,
    'catalog.account.profileEdit.personalProfileEdit.actions',
  );
  const text_36172ff32759 = translate(locale, 'catalog.errors.errors.shared.400');
  const text_d6873a3168c7 = translate(locale, 'catalog.errors.errors.shared.401');
  const text_64e99494313b = translate(locale, 'catalog.errors.errors.shared.403');
  const text_14c150312619 = translate(locale, 'catalog.errors.errors.shared.404');
  const text_3caa4f5c26f5 = translate(locale, 'catalog.errors.errors.shared.409');
  const text_1e5a2b09970f = translate(locale, 'catalog.errors.errors.shared.410');
  const text_38dd8a208dd7 = translate(locale, 'catalog.errors.errors.shared.412');
  const text_f5d382890abb = translate(locale, 'catalog.errors.errors.shared.413');
  const text_a68f5b3bd878 = translate(locale, 'catalog.errors.errors.shared.415');
  const text_a3d642be9271 = translate(locale, 'catalog.errors.errors.shared.422');
  const text_0a8d14abd16d = translate(locale, 'catalog.errors.errors.shared.429');
  const text_8479f8b715fa = translate(locale, 'catalog.errors.errors.shared.502');
  const text_02ed709e8539 = translate(locale, 'catalog.errors.errors.shared.503');
  const text_9f4ad9f85b6e = translate(locale, 'catalog.errors.errors.shared.504');
  const text_f44e9116c700 = translate(locale, 'catalog.errors.errors.shared.fILESIZEMISMATCH');
  const text_38ffcfa94bb6 = translate(
    locale,
    'catalog.errors.errors.shared.fILETRANSFERUNAVAILABLE',
  );
  const text_82e1bd88c000 = translate(locale, 'catalog.errors.errors.shared.oTPSERVICEUNAVAILABLE');
  const text_5eb66690dcf3 = translate(locale, 'catalog.errors.errors.shared.oTPREQUESTTIMEOUT');
  const text_ea981a3518df = translate(locale, 'catalog.errors.errors.shared.oTPRESPONSEINVALID');
  const text_af6c1c6896ae = translate(locale, 'catalog.errors.errors.shared.cONTRACTMISMATCH');
  const text_d5acb6312ff1 = translate(locale, 'catalog.errors.errors.shared.uPSTREAMUNAVAILABLE');
  const text_ad5229f8ee19 = translate(locale, 'catalog.errors.errors.shared.nETWORKERROR');
  const text_e072ddab3385 = translate(locale, 'catalog.errors.errors.shared.fILENOTREADY');
  const text_ba991e0be96f = translate(
    locale,
    'catalog.errors.errors.shared.cONVERSATIONPHOTONOTREADY',
  );
  const text_c15951f9823d = translate(
    locale,
    'catalog.errors.errors.shared.aISOURCERETRIEVALNOTAVAILABLE',
  );
  const text_dcb6f8b3c5b3 = translate(locale, 'catalog.errors.errors.shared.mESSAGESAFETYBLOCKED');
  const text_c77ef153369e = translate(
    locale,
    'catalog.errors.errors.shared.mESSAGESAFETYUNAVAILABLE',
  );
  const text_aef30a79f03c = translate(
    locale,
    'catalog.errors.errors.shared.cONVERSATIONPHOTOTYPENOTALLOWED',
  );
  const text_aa05f1e891b4 = translate(
    locale,
    'catalog.errors.errors.shared.cONVERSATIONINVITATIONREQUIRED',
  );
  const text_1ac55254f9c7 = translate(locale, 'catalog.errors.errors.shared.fILEEMPTY');
  const text_104fba439e99 = translate(
    locale,
    'catalog.errors.errors.shared.dIRECTRECIPIENTNOTAVAILABLE',
  );
  const text_fe721ecda2f5 = translate(locale, 'catalog.errors.errors.shared.cONVERSATIONNOTFOUND');
  const text_139ca31a21fe = translate(
    locale,
    'catalog.errors.errors.shared.pROFILEPHOTOTYPENOTALLOWED',
  );
  const text_bb5e08a5ebf0 = translate(
    locale,
    'catalog.errors.errors.shared.pROFILEVALIDATIONFAILED',
  );
  const text_7766da227ecc = translate(
    locale,
    'catalog.errors.errors.shared.oRGANIZATIONWORKSPACEREQUIRED',
  );
  const text_54346a917424 = translate(
    locale,
    'catalog.errors.errors.shared.mESSAGESAFETYREVIEWREQUIRED',
  );
  const text_2d40431bc2c6 = translate(locale, 'catalog.errors.errors.shared.fILETYPENOTALLOWED');
  const text_0f076f363d5b = translate(locale, 'catalog.errors.errors.shared.label');
  const text_2b19b226827a = translate(locale, 'catalog.errors.errors.shared.labelVariant2');
  const text_d10610563eab = translate(locale, 'catalog.errors.errors.shared.labelVariant3');
  const text_050985dab36b = translate(
    locale,
    'catalog.account.authFeedback.loginFailureMessage.label',
  );
  const text_e0490943e820 = translate(
    locale,
    'catalog.account.authFeedback.loginFailureMessage.labelVariant2',
  );
  const text_4a9646071ab5 = translate(
    locale,
    'catalog.account.authFeedback.loginFailureMessage.labelVariant3',
  );
  const text_4d331365b93f = translate(
    locale,
    'catalog.account.authFeedback.loginFailureMessage.labelVariant4',
  );
  const text_586075f939b9 = translate(
    locale,
    'catalog.account.authFeedback.loginFailureMessage.labelVariant5',
  );
  const text_5d42ae33c835 = translate(locale, 'catalog.account.authIdentifiers.shared.label');
  const text_551172e4a77d = translate(
    locale,
    'catalog.account.authIdentifiers.shared.labelVariant2',
  );
  const text_58959f75f51a = translate(locale, 'catalog.account.examAttachment.examFileIssue.label');
  const text_cc3962f50c27 = translate(
    locale,
    'catalog.account.examAttachment.examFileIssue.labelVariant2',
  );
  const text_cc55eba1583f = translate(
    locale,
    'catalog.account.examAttachment.examFileIssue.labelVariant3',
  );
  const text_3526235fe98e = translate(
    locale,
    'catalog.account.examAttachment.examFileIssue.labelVariant4',
  );
  const text_1212e6c5e2b8 = translate(
    locale,
    'catalog.account.examAttachment.examFileIssue.labelVariant5',
  );
  const text_e4927b65d3f9 = translate(locale, 'catalog.account.formatting.date.label');
  const text_e30d72bc4478 = translate(locale, 'catalog.account.formatting.money.label');
  const text_cdc6e8cc2a3a = translate(locale, 'catalog.account.formatting.money.labelVariant2');
  const format_93ede2303df6 = (value0: unknown, value1: unknown) =>
    translate(locale, 'catalog.account.formatting.money.labelVariant3', {
      value0: String(value0),
      value1: String(value1),
    });
  const text_c1680ce3f338 = translate(locale, 'catalog.account.jalaliDate.dateRangeError.label');
  const text_4ad57c605a1b = translate(
    locale,
    'catalog.account.jalaliDate.dateRangeError.labelVariant2',
  );
  const text_b7009556ce7f = translate(
    locale,
    'catalog.account.submissionFile.submissionFileError.label',
  );
  const schoolOverview = {
    dailyNavigation: translate(locale, 'catalog.school.overview.dailyNavigation'),
    freshAnswers: translate(locale, 'catalog.school.overview.freshAnswers'),
    lessonDrafts: translate(locale, 'catalog.school.overview.lessonDrafts'),
    lessonDraftHint: translate(locale, 'catalog.school.overview.lessonDraftHint'),
    teacherSummary: translate(locale, 'catalog.school.overview.teacherSummary'),
  };
  const text_e3ca4bcedb43 = translate(
    locale,
    'catalog.account.shell.personalShellContent.description',
  );
  const text_f5c836497867 = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.descriptionVariant7',
  );
  const text_b70ec4ed1525 = translate(locale, 'catalog.school.manager.classes.labelVariant3');
  const integration80c = {
    chooseTeacher: translate(locale, 'catalog.independent.requests.chooseTeacher'),
    teacherProposal: translate(locale, 'catalog.independent.requests.teacherProposal'),
    requests: translate(locale, 'catalog.independent.requests.requests'),
    draft: translate(locale, 'catalog.independent.requests.draft'),
    submit: translate(locale, 'catalog.independent.requests.submit'),
    saved: translate(locale, 'catalog.independent.requests.saved'),
    refresh: translate(locale, 'catalog.independent.requests.refresh'),
    edit: translate(locale, 'catalog.independent.requests.edit'),
    cancel: translate(locale, 'catalog.independent.requests.cancel'),
    purpose: translate(locale, 'catalog.independent.requests.purpose'),
    capacity: translate(locale, 'catalog.independent.requests.capacity'),
    reason: translate(locale, 'catalog.independent.requests.reason'),
    versionConflict: translate(locale, 'catalog.independent.requests.versionConflict'),
    retry: translate(locale, 'catalog.independent.requests.retry'),
    created: translate(locale, 'catalog.independent.requests.created'),
    noRequests: translate(locale, 'catalog.independent.requests.noRequests'),
    states: {
      Draft: translate(locale, 'catalog.independent.requests.states.draft'),
      Submitted: translate(locale, 'catalog.independent.requests.states.submitted'),
      UnderReview: translate(locale, 'catalog.independent.requests.states.underReview'),
      NeedsChanges: translate(locale, 'catalog.independent.requests.states.needsChanges'),
      Approved: translate(locale, 'catalog.independent.requests.states.approved'),
      Rejected: translate(locale, 'catalog.independent.requests.states.rejected'),
      Cancelled: translate(locale, 'catalog.independent.requests.states.cancelled'),
      Active: translate(locale, 'catalog.independent.requests.states.active'),
      Suspended: translate(locale, 'catalog.independent.requests.states.suspended'),
      Archived: translate(locale, 'catalog.independent.requests.states.archived'),
      Pending: translate(locale, 'catalog.independent.requests.states.pending'),
      Accepted: translate(locale, 'catalog.independent.requests.states.accepted'),
      Declined: translate(locale, 'catalog.independent.requests.states.declined'),
      Expired: translate(locale, 'catalog.independent.requests.states.expired'),
      Revoked: translate(locale, 'catalog.independent.requests.states.revoked'),
      Provisioning: translate(locale, 'catalog.independent.requests.states.provisioning'),
      Ready: translate(locale, 'catalog.independent.requests.states.ready'),
      Failed: translate(locale, 'catalog.independent.requests.states.failed'),
      Unknown: translate(locale, 'catalog.independent.requests.states.unknown'),
    } as Record<string, string>,
    status: translate(locale, 'catalog.independent.requests.status'),
    history: translate(locale, 'catalog.independent.requests.history'),
    members: translate(locale, 'catalog.independent.requests.members'),
    invite: translate(locale, 'catalog.independent.requests.invite'),
    invitations: translate(locale, 'catalog.independent.requests.invitations'),
    accept: translate(locale, 'catalog.independent.requests.accept'),
    decline: translate(locale, 'catalog.independent.requests.decline'),
    revoke: translate(locale, 'catalog.independent.requests.revoke'),
    join: translate(locale, 'catalog.independent.requests.join'),
    joins: translate(locale, 'catalog.independent.requests.joins'),
    approve: translate(locale, 'catalog.independent.requests.approve'),
    reject: translate(locale, 'catalog.independent.requests.reject'),
    pendingMember: translate(locale, 'catalog.independent.requests.pendingMember'),
    spaces: translate(locale, 'catalog.independent.requests.spaces'),
    group: translate(locale, 'catalog.independent.requests.group'),
    channel: translate(locale, 'catalog.independent.requests.channel'),
    repair: translate(locale, 'catalog.independent.requests.repair'),
    repairPending: translate(locale, 'catalog.independent.requests.repairPending'),
    settings: translate(locale, 'catalog.independent.requests.settings'),
    accepting: translate(locale, 'catalog.independent.requests.accepting'),
    save: translate(locale, 'catalog.independent.requests.save'),
    activate: translate(locale, 'catalog.independent.requests.activate'),
    suspend: translate(locale, 'catalog.independent.requests.suspend'),
    archive: translate(locale, 'catalog.independent.requests.archive'),
    roles: translate(locale, 'catalog.independent.requests.roles'),
    learner: translate(locale, 'catalog.independent.requests.learner'),
    teacher: translate(locale, 'catalog.independent.requests.teacher'),
    manager: translate(locale, 'catalog.independent.requests.manager'),
    remove: translate(locale, 'catalog.independent.requests.remove'),
    grants: translate(locale, 'catalog.independent.requests.grants'),
    authorAssignments: translate(locale, 'catalog.independent.requests.authorAssignments'),
    authorExams: translate(locale, 'catalog.independent.requests.authorExams'),
    grade: translate(locale, 'catalog.independent.requests.grade'),
    grantHint: translate(locale, 'catalog.independent.requests.grantHint'),
    transfer: translate(locale, 'catalog.independent.requests.transfer'),
    transferTarget: translate(locale, 'catalog.independent.requests.transferTarget'),
    transferAccept: translate(locale, 'catalog.independent.requests.transferAccept'),
    transferDecline: translate(locale, 'catalog.independent.requests.transferDecline'),
    noItems: translate(locale, 'catalog.independent.requests.noItems'),
    learning: translate(locale, 'catalog.independent.requests.learning'),
    assignments: translate(locale, 'catalog.independent.requests.assignments'),
    exams: translate(locale, 'catalog.independent.requests.exams'),
    open: translate(locale, 'catalog.independent.requests.open'),
    title: translate(locale, 'catalog.independent.requests.title'),
    description: translate(locale, 'catalog.independent.requests.description'),
    target: translate(locale, 'catalog.independent.requests.target'),
    viewRequest: translate(locale, 'catalog.independent.requests.viewRequest'),
    formationHint: translate(locale, 'catalog.independent.requests.formationHint'),
    managerAccepted: translate(locale, 'catalog.independent.requests.managerAccepted'),
    yes: translate(locale, 'catalog.independent.requests.yes'),
    no: translate(locale, 'catalog.independent.requests.no'),
    permissionsUnavailable: translate(
      locale,
      'catalog.independent.requests.permissionsUnavailable',
    ),
    action: translate(locale, 'catalog.independent.requests.action'),
    name: translate(locale, 'catalog.independent.requests.name'),
    changed: translate(locale, 'catalog.independent.requests.changed'),
    localDraft: translate(locale, 'catalog.independent.requests.localDraft'),
    incomplete: translate(locale, 'catalog.independent.requests.incomplete'),
    expired: translate(locale, 'catalog.independent.requests.expired'),
    independent: translate(locale, 'catalog.independent.requests.independent'),
    emptyBody: translate(locale, 'catalog.independent.requests.emptyBody'),
    all: translate(locale, 'catalog.independent.requests.all'),
  };
  const vnext = {
    activityKinds: {
      Lesson: translate(locale, 'catalog.school.memberships.activityKinds.lesson'),
      Assignment: translate(locale, 'catalog.school.memberships.activityKinds.assignment'),
      Exam: translate(locale, 'catalog.school.memberships.activityKinds.exam'),
      Session: translate(locale, 'catalog.school.memberships.activityKinds.session'),
    },
    sentInvitations: translate(locale, 'catalog.school.memberships.sentInvitations'),
    sentHint: translate(locale, 'catalog.school.memberships.sentHint'),
    myInvitations: translate(locale, 'catalog.school.memberships.myInvitations'),
    invitationType: translate(locale, 'catalog.school.memberships.invitationType'),
    all: translate(locale, 'catalog.school.memberships.all'),
    status: translate(locale, 'catalog.school.memberships.status'),
    Membership: translate(locale, 'catalog.school.memberships.membership'),
    PersonLink: translate(locale, 'catalog.school.memberships.personLink'),
    GuardianLink: translate(locale, 'catalog.school.memberships.guardianLink'),
    recipient: translate(locale, 'catalog.school.memberships.recipient'),
    revoke: translate(locale, 'catalog.school.memberships.revoke'),
    unavailableAction: translate(locale, 'catalog.school.memberships.unavailableAction'),
    reason: translate(locale, 'catalog.school.memberships.reason'),
    manageRoles: translate(locale, 'catalog.school.memberships.manageRoles'),
    roleAction: translate(locale, 'catalog.school.memberships.roleAction'),
    grantRole: translate(locale, 'catalog.school.memberships.grantRole'),
    changeRole: translate(locale, 'catalog.school.memberships.changeRole'),
    endRole: translate(locale, 'catalog.school.memberships.endRole'),
    endMembership: translate(locale, 'catalog.school.memberships.endMembership'),
    activeRole: translate(locale, 'catalog.school.memberships.activeRole'),
    newRole: translate(locale, 'catalog.school.memberships.newRole'),
    roleHint: translate(locale, 'catalog.school.memberships.roleHint'),
    confirmMutation: translate(locale, 'catalog.school.memberships.confirmMutation'),
    confirmRole: translate(locale, 'catalog.school.memberships.confirmRole'),
    refreshVersion: translate(locale, 'catalog.school.memberships.refreshVersion'),
    refreshSettings: translate(locale, 'catalog.school.memberships.refreshSettings'),
    saved: translate(locale, 'catalog.school.memberships.saved'),
    close: translate(locale, 'catalog.school.memberships.close'),
    classSettings: translate(locale, 'catalog.school.memberships.classSettings'),
    classSettingsTitle: translate(locale, 'catalog.school.memberships.classSettingsTitle'),
    saveClassSettings: translate(locale, 'catalog.school.memberships.saveClassSettings'),
    confirmCapacityTitle: translate(locale, 'catalog.school.memberships.confirmCapacityTitle'),
    settingsConflictTitle: translate(locale, 'catalog.school.memberships.settingsConflictTitle'),
    previousCapacity: translate(locale, 'catalog.school.memberships.previousCapacity'),
    nextCapacity: translate(locale, 'catalog.school.memberships.nextCapacity'),
    activeEnrollment: translate(locale, 'catalog.school.memberships.activeEnrollment'),
    capacityPolicy: translate(locale, 'catalog.school.memberships.capacityPolicy'),
    confirmSettings: translate(locale, 'catalog.school.memberships.confirmSettings'),
    reviewLatest: translate(locale, 'catalog.school.memberships.reviewLatest'),
    classSettingsHint: translate(locale, 'catalog.school.memberships.classSettingsHint'),
    title: translate(locale, 'catalog.school.memberships.title'),
    capacity: translate(locale, 'catalog.school.memberships.capacity'),
    save: translate(locale, 'catalog.school.memberships.save'),
    emptyVersion: translate(locale, 'catalog.school.memberships.emptyVersion'),
    contentActivities: translate(locale, 'catalog.school.memberships.contentActivities'),
    teacher: translate(locale, 'catalog.school.memberships.teacher'),
    contentKind: translate(locale, 'catalog.school.memberships.contentKind'),
    from: translate(locale, 'catalog.school.memberships.from'),
    to: translate(locale, 'catalog.school.memberships.to'),
    revision: translate(locale, 'catalog.school.memberships.revision'),
    publicationTime: translate(locale, 'catalog.school.memberships.publicationTime'),
    empty: translate(locale, 'catalog.school.memberships.empty'),
    examDiscovery: translate(locale, 'catalog.school.memberships.examDiscovery'),
    examDiscoveryHint: translate(locale, 'catalog.school.memberships.examDiscoveryHint'),
    searchExams: translate(locale, 'catalog.school.memberships.searchExams'),
    invitationFrom: translate(locale, 'catalog.school.memberships.invitationFrom'),
    guardian: translate(locale, 'catalog.school.memberships.guardian'),
    unnamedGuardian: translate(locale, 'catalog.school.memberships.unnamedGuardian'),
    delegatedHint: translate(locale, 'catalog.school.memberships.delegatedHint'),
    noDelegation: translate(locale, 'catalog.school.memberships.noDelegation'),
    paymentUnavailable: translate(locale, 'catalog.school.memberships.paymentUnavailable'),
    lastManager: translate(locale, 'catalog.school.memberships.lastManager'),
    capacityConflict: translate(locale, 'catalog.school.memberships.capacityConflict'),
    delegationDenied: translate(locale, 'catalog.school.memberships.delegationDenied'),
    pushUnavailable: translate(locale, 'catalog.school.memberships.pushUnavailable'),
  };
  const messagingInvitations = {
    title: translate(locale, 'catalog.messages.invitations.title'),
    empty: translate(locale, 'catalog.messages.invitations.empty'),
    pending: translate(locale, 'catalog.messages.invitations.pending'),
    explanation: translate(locale, 'catalog.messages.invitations.explanation'),
    expires: translate(locale, 'catalog.messages.invitations.expires'),
    expired: translate(locale, 'catalog.messages.invitations.expired'),
    accept: translate(locale, 'catalog.messages.invitations.accept'),
    decline: translate(locale, 'catalog.messages.invitations.decline'),
    busy: translate(locale, 'catalog.messages.invitations.busy'),
    received: translate(locale, 'catalog.messages.invitations.received'),
    declined: translate(locale, 'catalog.messages.invitations.declined'),
    refresh: translate(locale, 'catalog.messages.invitations.refresh'),
    pendingCreatorExplanation: translate(
      locale,
      'catalog.messages.invitations.pendingCreatorExplanation',
    ),
  };
  const v71Ui = {
    newMessage: translate(locale, 'catalog.messages.actions.newMessage'),
    newGroup: translate(locale, 'catalog.messages.actions.newGroup'),
    newChannel: translate(locale, 'catalog.messages.actions.newChannel'),
    newContact: translate(locale, 'catalog.messages.actions.newContact'),
    searchContacts: translate(locale, 'catalog.messages.actions.searchContacts'),
    contacts: translate(locale, 'catalog.messages.actions.contacts'),
    inboxMore: translate(locale, 'catalog.messages.actions.inboxMore'),
    archive: translate(locale, 'catalog.messages.actions.archive'),
    folders: translate(locale, 'catalog.messages.actions.folders'),
    allFolders: translate(locale, 'catalog.messages.actions.allFolders'),
    invitations: translate(locale, 'catalog.messages.actions.invitations'),
    invitationCount: (count: string) =>
      translate(locale, 'catalog.messages.actions.invitationCount') +
      count +
      translate(locale, 'catalog.messages.actions.invitationCountVariant2'),
    receivedInvitations: translate(locale, 'catalog.messages.actions.receivedInvitations'),
    noInvitations: translate(locale, 'catalog.messages.actions.noInvitations'),
    invitationTitle: translate(locale, 'catalog.messages.actions.invitationTitle'),
    invitationDetailsUnavailable: translate(
      locale,
      'catalog.messages.actions.invitationDetailsUnavailable',
    ),
    invitedBy: translate(locale, 'catalog.messages.actions.invitedBy'),
    invitationStatuses: {
      Pending: translate(locale, 'catalog.messages.actions.invitationStatuses.pending'),
      Accepted: translate(locale, 'catalog.messages.actions.invitationStatuses.accepted'),
      Declined: translate(locale, 'catalog.messages.actions.invitationStatuses.declined'),
      Revoked: translate(locale, 'catalog.messages.actions.invitationStatuses.revoked'),
      Expired: translate(locale, 'catalog.messages.actions.invitationStatuses.expired'),
    },
    unknownInvitationStatus: translate(locale, 'catalog.messages.actions.unknownInvitationStatus'),
  };
  const messagingPrivacyDefaults = {
    everyone: translate(locale, 'catalog.messages.privacyDefaults.everyone'),
    unsaved: translate(locale, 'catalog.messages.privacyDefaults.unsaved'),
  };
  const messagingWorkspace = {
    title: translate(locale, 'catalog.messages.workspace.title'),
    explanation: translate(locale, 'catalog.messages.workspace.explanation'),
    unresolvedTitle: translate(locale, 'catalog.messages.workspace.unresolvedTitle'),
    unresolvedExplanation: translate(locale, 'catalog.messages.workspace.unresolvedExplanation'),
    select: translate(locale, 'catalog.messages.workspace.select'),
    changing: translate(locale, 'catalog.messages.workspace.changing'),
    noMatchingWorkspace: translate(locale, 'catalog.messages.workspace.noMatchingWorkspace'),
    noAlternativeWorkspace: translate(locale, 'catalog.messages.workspace.noAlternativeWorkspace'),
    back: translate(locale, 'catalog.messages.workspace.back'),
    refresh: translate(locale, 'catalog.messages.workspace.refresh'),
  };
  const text_25c0dfd543f5 = translate(
    locale,
    'catalog.independent.classManagement.invitation.descriptionVariant3',
  );
  const text_f4044f423956 = translate(locale, 'catalog.school.manager.classes.labelVariant4');
  const text_fc6eddd72380 = translate(locale, 'catalog.school.creationPages.classCreatePage.title');
  const text_adc12f54cff9 = translate(locale, 'catalog.school.workflow.workflowForm.title');
  const text_a517344f3199 = translate(
    locale,
    'catalog.school.directory.catalogPicker.titleVariant2',
  );
  const text_cdb566689830 = translate(
    locale,
    'catalog.messages.richMessages.scheduledMessages.label',
  );
  const text_757dc74803e0 = translate(
    locale,
    'catalog.messages.conversationPages.managedInfo.descriptionVariant3',
  );
  const text_d03ebcbee43f = translate(
    locale,
    'catalog.messages.conversationPages.managedInfo.titleVariant4',
  );
  const text_7e55ad7a8ca8 = translate(
    locale,
    'catalog.messages.conversationPages.managedInfo.descriptionVariant4',
  );
  const text_3ee0bcbbe619 = translate(locale, 'catalog.messages.richMessages.checklistCard.label');
  const text_a4cef48f2df3 = translate(
    locale,
    'catalog.messages.richMessages.scheduledMessages.labelVariant2',
  );
  const text_1ebfb10a5f69 = translate(
    locale,
    'catalog.messages.richMessages.scheduledMessages.triggerControl',
  );
  const text_2637675e9b26 = translate(
    locale,
    'catalog.messages.richMessages.scheduledMessages.description',
  );
  const text_09ac966bd1cb = translate(
    locale,
    'catalog.account.settings.appearanceSettings.titleVariant3',
  );
  const text_616dd96097f5 = translate(locale, 'catalog.messages.privacy.blockedPeople.value');
  const text_940319dcd7db = translate(
    locale,
    'catalog.account.notificationSettings.notificationSettings.titleVariant3',
  );
  const text_f6aa82db3906 = translate(
    locale,
    'catalog.messages.conversationRoom.resolvedConversationRoom.labelVariant19',
  );
  const text_4b761b981529 = translate(locale, 'catalog.resources.catalog.sourceDetail.overview');
  const text_b731da1e2e04 = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.labelVariant8',
  );
  const text_5d94e336834f = translate(
    locale,
    'catalog.resources.catalog.sourceSummary.labelVariant2',
  );
  const text_c17f0b65eb98 = translate(
    locale,
    'catalog.resources.catalog.resolvedSource.labelVariant9',
  );
  const text_c861d4a9c39f = translate(locale, 'catalog.resources.catalog.sourceNavigation.title');
  const text_e8300534d21f = translate(
    locale,
    'catalog.resources.catalog.sourceNavigation.titleVariant2',
  );
  const text_d90a435157c3 = translate(
    locale,
    'catalog.resources.catalog.sourceNavigation.titleVariant3',
  );
  const text_4b76e7195c0f = translate(locale, 'catalog.resources.catalog.sourceDetail.title');
  const text_fe2fa4ad990a = translate(
    locale,
    'catalog.resources.catalog.sourceFrame.titleVariant2',
  );
  const text_58b53f9acd41 = translate(
    locale,
    'catalog.resources.catalog.sourceCatalog.labelVariant4',
  );
  const text_dd3d2b04ab97 = translate(locale, 'catalog.school.manager.classes.titleVariant2');
  const text_f8b9003a2e77 = translate(locale, 'catalog.school.manager.classes.titleVariant3');
  const text_da4ec17decdd = translate(locale, 'catalog.school.manager.classes.titleVariant4');
  const text_844f0342e624 = translate(locale, 'catalog.school.manager.classes.descriptionVariant2');
  const text_b5e55332516d = translate(locale, 'catalog.auth.loginResume.loginResume.title');
  const text_d8b2159d59fd = translate(locale, 'catalog.auth.loginResume.loginResume.description');
  const text_9b009e657294 = translate(locale, 'catalog.auth.loginResume.loginResume.label');
  const text_01772a20d830 = translate(
    locale,
    'catalog.school.managerClassCards.managerClassContext.label',
  );
  const text_3c19c6f1ae0d = translate(
    locale,
    'catalog.school.managerClassCards.managerClassContext.labelVariant2',
  );
  const learningReports = {
    navigation: translate(locale, 'catalog.school.reports.navigation'),
    studentTitle: translate(locale, 'catalog.school.reports.studentTitle'),
    classTitle: translate(locale, 'catalog.school.reports.classTitle'),
    categories: translate(locale, 'catalog.school.reports.categories'),
    grades: translate(locale, 'catalog.school.reports.grades'),
    attendance: translate(locale, 'catalog.school.reports.attendance'),
    assignments: translate(locale, 'catalog.school.reports.assignments'),
    exams: translate(locale, 'catalog.school.reports.exams'),
    class: translate(locale, 'catalog.school.reports.class'),
    learner: translate(locale, 'catalog.school.reports.learner'),
    chooseClass: translate(locale, 'catalog.school.reports.chooseClass'),
    noClass: translate(locale, 'catalog.school.reports.noClass'),
    title: translate(locale, 'catalog.school.reports.title'),
    status: translate(locale, 'catalog.school.reports.status'),
    score: translate(locale, 'catalog.school.reports.score'),
    when: translate(locale, 'catalog.school.reports.when'),
    unknown: translate(locale, 'catalog.school.reports.unknown'),
    noScore: translate(locale, 'catalog.school.reports.noScore'),
    notApplicable: translate(locale, 'catalog.school.reports.notApplicable'),
    updated: translate(locale, 'catalog.school.reports.updated'),
    empty: translate(locale, 'catalog.school.reports.empty'),
    emptyDescription: translate(locale, 'catalog.school.reports.emptyDescription'),
  };
  const reportExport = {
    range: translate(locale, 'catalog.school.reportExport.range'),
    lastRequest: translate(locale, 'catalog.school.reportExport.lastRequest'),
    back: translate(locale, 'catalog.school.reportExport.back'),
    failed: translate(locale, 'catalog.school.reportExport.failed'),
    unavailable: translate(locale, 'catalog.school.reportExport.unavailable'),
    configure: translate(locale, 'catalog.school.reportExport.configure'),
    create: translate(locale, 'catalog.school.reportExport.create'),
    cancel: translate(locale, 'catalog.school.reportExport.cancel'),
    type: translate(locale, 'catalog.school.reportExport.type'),
    format: translate(locale, 'catalog.school.reportExport.format'),
    csv: translate(locale, 'catalog.school.reportExport.csv'),
    from: translate(locale, 'catalog.school.reportExport.from'),
    to: translate(locale, 'catalog.school.reportExport.to'),
    attendance: translate(locale, 'catalog.school.reportExport.attendance'),
    assessments: translate(locale, 'catalog.school.reportExport.assessments'),
    enrollments: translate(locale, 'catalog.school.reportExport.enrollments'),
    workload: translate(locale, 'catalog.school.reportExport.workload'),
    invalidRange: translate(locale, 'catalog.school.reportExport.invalidRange'),
    allowedOnly: translate(locale, 'catalog.school.reportExport.allowedOnly'),
    preparing: translate(locale, 'catalog.school.reportExport.preparing'),
    ready: translate(locale, 'catalog.school.reportExport.ready'),
    status: translate(locale, 'catalog.school.reportExport.status'),
    rows: translate(locale, 'catalog.school.reportExport.rows'),
    requested: translate(locale, 'catalog.school.reportExport.requested'),
    keepRequest: translate(locale, 'catalog.school.reportExport.keepRequest'),
    download: translate(locale, 'catalog.school.reportExport.download'),
    downloading: translate(locale, 'catalog.school.reportExport.downloading'),
    check: translate(locale, 'catalog.school.reportExport.check'),
    newExport: translate(locale, 'catalog.school.reportExport.newExport'),
    statuses: {
      Queued: translate(locale, 'catalog.school.reportExport.statuses.queued'),
      Processing: translate(locale, 'catalog.school.reportExport.statuses.processing'),
      Completed: translate(locale, 'catalog.school.reportExport.statuses.completed'),
      Failed: translate(locale, 'catalog.school.reportExport.statuses.failed'),
    },
  };
  const scheduleFilters = {
    thisClass: translate(locale, 'catalog.school.scheduleFilters.thisClass'),
    authorizedSchedule: translate(locale, 'catalog.school.scheduleFilters.authorizedSchedule'),
    title: translate(locale, 'catalog.school.scheduleFilters.title'),
    date: translate(locale, 'catalog.school.scheduleFilters.date'),
    class: translate(locale, 'catalog.school.scheduleFilters.class'),
    allClasses: translate(locale, 'catalog.school.scheduleFilters.allClasses'),
    cancelled: translate(locale, 'catalog.school.scheduleFilters.cancelled'),
    apply: translate(locale, 'catalog.school.scheduleFilters.apply'),
    reset: translate(locale, 'catalog.school.scheduleFilters.reset'),
  };
  const unsavedNavigation = {
    title: translate(locale, 'catalog.navigation.unsaved.title'),
    description: translate(locale, 'catalog.navigation.unsaved.description'),
    continueEditing: translate(locale, 'catalog.navigation.unsaved.continueEditing'),
    leaveWithoutSaving: translate(locale, 'catalog.navigation.unsaved.leaveWithoutSaving'),
    discardAndLeave: translate(locale, 'catalog.navigation.unsaved.discardAndLeave'),
  };
  const privacySettings = {
    title: translate(locale, 'catalog.messages.privacy.title'),
    blockedTitle: translate(locale, 'catalog.messages.privacy.blockedTitle'),
    blockedSearch: translate(locale, 'catalog.messages.privacy.blockedSearch'),
    unblockSelected: translate(locale, 'catalog.messages.privacy.unblockSelected'),
    direct: translate(locale, 'catalog.messages.privacy.direct'),
    phoneVisibility: translate(locale, 'catalog.messages.privacy.phoneVisibility'),
    phoneDiscovery: translate(locale, 'catalog.messages.privacy.phoneDiscovery'),
    groupInvites: translate(locale, 'catalog.messages.privacy.groupInvites'),
    presence: translate(locale, 'catalog.messages.privacy.presence'),
    directDialog: translate(locale, 'catalog.messages.privacy.directDialog'),
    save: translate(locale, 'catalog.messages.privacy.save'),
    apply: translate(locale, 'catalog.messages.privacy.apply'),
    applyDirect: translate(locale, 'catalog.messages.privacy.applyDirect'),
    choose: translate(locale, 'catalog.messages.privacy.choose'),
    draftHint: translate(locale, 'catalog.messages.privacy.draftHint'),
    audiences: {
      Everyone: translate(locale, 'catalog.messages.privacy.audiences.everyone'),
      Contacts: translate(locale, 'catalog.messages.privacy.audiences.contacts'),
      Nobody: translate(locale, 'catalog.messages.privacy.audiences.nobody'),
    },
    audienceDescriptions: {
      Everyone: translate(locale, 'catalog.messages.privacy.audienceDescriptions.everyone'),
      Contacts: translate(locale, 'catalog.messages.privacy.audienceDescriptions.contacts'),
      Nobody: translate(locale, 'catalog.messages.privacy.audienceDescriptions.nobody'),
    },
  };
  const v5Product = {
    newPersonRecord: translate(locale, 'catalog.account.product.newPersonRecord'),
    formationSteps: [
      translate(locale, 'catalog.account.product.formationSteps.item1'),
      translate(locale, 'catalog.account.product.formationSteps.item2'),
      translate(locale, 'catalog.account.product.formationSteps.item3'),
    ],
    requestNext: translate(locale, 'catalog.account.product.requestNext'),
    personalWorkspace: translate(locale, 'catalog.account.product.personalWorkspace'),
    listSeparator: translate(locale, 'catalog.account.product.listSeparator'),
    weekNavigation: translate(locale, 'catalog.account.product.weekNavigation'),
    schoolToday: translate(locale, 'catalog.account.product.schoolToday'),
    noUpcomingSession: translate(locale, 'catalog.account.product.noUpcomingSession'),
    noUpcomingSessionHint: translate(locale, 'catalog.account.product.noUpcomingSessionHint'),
    requestActiveAccounts: translate(locale, 'catalog.account.product.requestActiveAccounts'),
    requestSubmitReview: translate(locale, 'catalog.account.product.requestSubmitReview'),
    requestSavedDraft: translate(locale, 'catalog.account.product.requestSavedDraft'),
    requestReconcileDraft: translate(locale, 'catalog.account.product.requestReconcileDraft'),
    assistantStart: translate(locale, 'catalog.account.product.assistantStart'),
    assistantIntro: translate(locale, 'catalog.account.product.assistantIntro'),
    assistantAnswerContext: translate(locale, 'catalog.account.product.assistantAnswerContext'),
    assistantConversationTitle: translate(
      locale,
      'catalog.account.product.assistantConversationTitle',
    ),
    extraEmptyTitle: translate(locale, 'catalog.account.product.extraEmptyTitle'),
    extraEmptyDescription: translate(locale, 'catalog.account.product.extraEmptyDescription'),
    extraAllAccounts: translate(locale, 'catalog.account.product.extraAllAccounts'),
    extraRequestPolicy: translate(locale, 'catalog.account.product.extraRequestPolicy'),
    extraInviteHint: translate(locale, 'catalog.account.product.extraInviteHint'),
    extraTabRequests: translate(locale, 'catalog.account.product.extraTabRequests'),
    extraTabInvites: translate(locale, 'catalog.account.product.extraTabInvites'),
    extraInviteDescription: translate(locale, 'catalog.account.product.extraInviteDescription'),
    requestClassTitle: translate(locale, 'catalog.account.product.requestClassTitle'),
    codeSafety: translate(locale, 'catalog.account.product.codeSafety'),
    independentLearningPending: translate(
      locale,
      'catalog.account.product.independentLearningPending',
    ),
    backToClass: translate(locale, 'catalog.account.product.backToClass'),
    profileFinancialTitle: translate(locale, 'catalog.account.product.profileFinancialTitle'),
    profileSubscriptionTitle: translate(locale, 'catalog.account.product.profileSubscriptionTitle'),
    requestDetails: translate(locale, 'catalog.account.product.requestDetails'),
    requestSubject: translate(locale, 'catalog.account.product.requestSubject'),
    requestAudience: translate(locale, 'catalog.account.product.requestAudience'),
    requestManagement: translate(locale, 'catalog.account.product.requestManagement'),
    requestReview: translate(locale, 'catalog.account.product.requestReview'),
    requestNameHint: translate(locale, 'catalog.account.product.requestNameHint'),
    requestNameRequiredHint: translate(locale, 'catalog.account.product.requestNameRequiredHint'),
    requestAudienceLabel: translate(locale, 'catalog.account.product.requestAudienceLabel'),
    requestCapacityHint: translate(locale, 'catalog.account.product.requestCapacityHint'),
    requestMembershipWays: translate(locale, 'catalog.account.product.requestMembershipWays'),
    requestByInvitation: translate(locale, 'catalog.account.product.requestByInvitation'),
    requestByJoin: translate(locale, 'catalog.account.product.requestByJoin'),
    requestAttendanceRules: translate(locale, 'catalog.account.product.requestAttendanceRules'),
    requestContinueManagement: translate(
      locale,
      'catalog.account.product.requestContinueManagement',
    ),
    requestContinueReview: translate(locale, 'catalog.account.product.requestContinueReview'),
    requestManager: translate(locale, 'catalog.account.product.requestManager'),
    requestSelf: translate(locale, 'catalog.account.product.requestSelf'),
    requestManagerPolicy: translate(locale, 'catalog.account.product.requestManagerPolicy'),
    requestTeacher: translate(locale, 'catalog.account.product.requestTeacher'),
    requestWithoutTeacher: translate(locale, 'catalog.account.product.requestWithoutTeacher'),
    requestProposeTeacher: translate(locale, 'catalog.account.product.requestProposeTeacher'),
    requestTeacherPolicy: translate(locale, 'catalog.account.product.requestTeacherPolicy'),
    requestAcceptRules: translate(locale, 'catalog.account.product.requestAcceptRules'),
    requestIndependence: translate(locale, 'catalog.account.product.requestIndependence'),
    requestDraftPolicy: translate(locale, 'catalog.account.product.requestDraftPolicy'),
    requestSubmissionPolicy: translate(locale, 'catalog.account.product.requestSubmissionPolicy'),
    requestLocalFields: translate(locale, 'catalog.account.product.requestLocalFields'),
    preferenceOn: translate(locale, 'catalog.account.product.preferenceOn'),
    readingLargeHint: translate(locale, 'catalog.account.product.readingLargeHint'),
    readingMotionHint: translate(locale, 'catalog.account.product.readingMotionHint'),
    preferenceOff: translate(locale, 'catalog.account.product.preferenceOff'),
    memberDetails: translate(locale, 'catalog.account.product.memberDetails'),
    classMember: translate(locale, 'catalog.account.product.classMember'),
    registeredTitle: translate(locale, 'catalog.account.product.registeredTitle'),
    groupEditorTitle: translate(locale, 'catalog.account.product.groupEditorTitle'),
    channelEditorTitle: translate(locale, 'catalog.account.product.channelEditorTitle'),
    groupEditorDescription: translate(locale, 'catalog.account.product.groupEditorDescription'),
    channelEditorDescription: translate(locale, 'catalog.account.product.channelEditorDescription'),
    saveGroupInfo: translate(locale, 'catalog.account.product.saveGroupInfo'),
    saveChannelInfo: translate(locale, 'catalog.account.product.saveChannelInfo'),
    groupInfoPolicy: translate(locale, 'catalog.account.product.groupInfoPolicy'),
    channelInfoPolicy: translate(locale, 'catalog.account.product.channelInfoPolicy'),
    groupPhoto: translate(locale, 'catalog.account.product.groupPhoto'),
    channelPhoto: translate(locale, 'catalog.account.product.channelPhoto'),
    conversationPhotoDescription: translate(
      locale,
      'catalog.account.product.conversationPhotoDescription',
    ),
    channelNotifications: translate(locale, 'catalog.account.product.channelNotifications'),
    channelNotificationsDescription: translate(
      locale,
      'catalog.account.product.channelNotificationsDescription',
    ),
    myConversations: translate(locale, 'catalog.account.product.myConversations'),
    conversationMembersDescription: translate(
      locale,
      'catalog.account.product.conversationMembersDescription',
    ),
    groupMembersTitle: translate(locale, 'catalog.account.product.groupMembersTitle'),
    channelMembersTitle: translate(locale, 'catalog.account.product.channelMembersTitle'),
    groupMediaTitle: translate(locale, 'catalog.account.product.groupMediaTitle'),
    channelMediaTitle: translate(locale, 'catalog.account.product.channelMediaTitle'),
    groupSettingsTitle: translate(locale, 'catalog.account.product.groupSettingsTitle'),
    channelSettingsTitle: translate(locale, 'catalog.account.product.channelSettingsTitle'),
    memberNameOrId: translate(locale, 'catalog.account.product.memberNameOrId'),
    memberName: translate(locale, 'catalog.account.product.memberName'),
    noMatchingMembers: translate(locale, 'catalog.account.product.noMatchingMembers'),
    clearMemberSearch: translate(locale, 'catalog.account.product.clearMemberSearch'),
    inviteLinksTitle: translate(locale, 'catalog.account.product.inviteLinksTitle'),
    inviteLinkActive: translate(locale, 'catalog.account.product.inviteLinkActive'),
    newInviteLinkTitle: translate(locale, 'catalog.account.product.newInviteLinkTitle'),
    inviteLinkDeadline: translate(locale, 'catalog.account.product.inviteLinkDeadline'),
    inviteLinkMaximumUses: translate(locale, 'catalog.account.product.inviteLinkMaximumUses'),
    inviteLinkApproval: translate(locale, 'catalog.account.product.inviteLinkApproval'),
    inviteLinkApprovalHint: translate(locale, 'catalog.account.product.inviteLinkApprovalHint'),
    inviteLinkFormPolicy: translate(locale, 'catalog.account.product.inviteLinkFormPolicy'),
    createInviteLink: translate(locale, 'catalog.account.product.createInviteLink'),
    inviteLinkInvalid: translate(locale, 'catalog.account.product.inviteLinkInvalid'),
    inviteLinksPolicy: translate(locale, 'catalog.account.product.inviteLinksPolicy'),
    groupJoinRequestsTitle: translate(locale, 'catalog.account.product.groupJoinRequestsTitle'),
    reviewJoinRequest: translate(locale, 'catalog.account.product.reviewJoinRequest'),
    joinReviewPolicy: translate(locale, 'catalog.account.product.joinReviewPolicy'),
    memberRoleFilter: translate(locale, 'catalog.account.product.memberRoleFilter'),
    allMembers: translate(locale, 'catalog.account.product.allMembers'),
    conversationAdmins: translate(locale, 'catalog.account.product.conversationAdmins'),
    conversationAdmin: translate(locale, 'catalog.account.product.conversationAdmin'),
    conversationOwner: translate(locale, 'catalog.account.product.conversationOwner'),
    invitePerson: translate(locale, 'catalog.account.product.invitePerson'),
    independentClassManager: translate(locale, 'catalog.account.product.independentClassManager'),
    conversationMemberRoles: {
      Owner: translate(locale, 'catalog.account.product.conversationMemberRoles.owner'),
      Admin: translate(locale, 'catalog.account.product.conversationMemberRoles.admin'),
      Member: translate(locale, 'catalog.account.product.conversationMemberRoles.member'),
    },
    memberPageSearchPolicy: translate(locale, 'catalog.account.product.memberPageSearchPolicy'),
    conversationMediaDescription: translate(
      locale,
      'catalog.account.product.conversationMediaDescription',
    ),
    conversationInvites: translate(locale, 'catalog.account.product.conversationInvites'),
    conversationInvitesDescription: translate(
      locale,
      'catalog.account.product.conversationInvitesDescription',
    ),
    conversationSettingsDescription: translate(
      locale,
      'catalog.account.product.conversationSettingsDescription',
    ),
    joinRequestsDescription: translate(locale, 'catalog.account.product.joinRequestsDescription'),
    archiveReason: translate(locale, 'catalog.account.product.archiveReason'),
    classLifecyclePolicy: {
      activate: translate(locale, 'catalog.account.product.classLifecyclePolicy.activate'),
      suspend: translate(locale, 'catalog.account.product.classLifecyclePolicy.suspend'),
      archive: translate(locale, 'catalog.account.product.classLifecyclePolicy.archive'),
    },
    memberNotOnPage: translate(locale, 'catalog.account.product.memberNotOnPage'),
    courseCatalog: translate(locale, 'catalog.account.product.courseCatalog'),
    educationalPeriod: translate(locale, 'catalog.account.product.educationalPeriod'),
    reviewClass: translate(locale, 'catalog.account.product.reviewClass'),
    activateClassAfterCreate: translate(locale, 'catalog.account.product.activateClassAfterCreate'),
    teachingClasses: translate(locale, 'catalog.account.product.teachingClasses'),
    newSession: translate(locale, 'catalog.account.product.newSession'),
    teachingDestinations: translate(locale, 'catalog.account.product.teachingDestinations'),
    teacherNewAnswers: translate(locale, 'catalog.account.product.teacherNewAnswers'),
    teacherTodaySessions: translate(locale, 'catalog.account.product.teacherTodaySessions'),
    learners: translate(locale, 'catalog.account.product.learners'),
    classStatusFilter: translate(locale, 'catalog.account.product.classStatusFilter'),
    teacherContent: translate(locale, 'catalog.account.product.teacherContent'),
    assignTeacher: translate(locale, 'catalog.account.product.assignTeacher'),
    chooseLearner: translate(locale, 'catalog.account.product.chooseLearner'),
    freeCapacity: translate(locale, 'catalog.account.product.freeCapacity'),
    activeEnrollment: translate(locale, 'catalog.account.product.activeEnrollment'),
    classLearners: translate(locale, 'catalog.account.product.classLearners'),
    classTeachers: translate(locale, 'catalog.account.product.classTeachers'),
    classTeachersPrefix: translate(locale, 'catalog.account.product.classTeachersPrefix'),
    teacherAssignmentPolicy: translate(locale, 'catalog.account.product.teacherAssignmentPolicy'),
    optionalSessionLink: translate(locale, 'catalog.account.product.optionalSessionLink'),
    classMemberTypes: translate(locale, 'catalog.account.product.classMemberTypes'),
    createGroup: translate(locale, 'catalog.account.product.createGroup'),
    selectPeople: translate(locale, 'catalog.account.product.selectPeople'),
    creationDescription: translate(locale, 'catalog.account.product.creationDescription'),
    groupDescription: translate(locale, 'catalog.account.product.groupDescription'),
    visibility: translate(locale, 'catalog.account.product.visibility'),
    classTitle: translate(locale, 'catalog.account.product.classTitle'),
    course: translate(locale, 'catalog.account.product.course'),
    period: translate(locale, 'catalog.account.product.period'),
    classMembersAndRoles: translate(locale, 'catalog.account.product.classMembersAndRoles'),
    inviteToClass: translate(locale, 'catalog.account.product.inviteToClass'),
    classHistory: translate(locale, 'catalog.account.product.classHistory'),
    classSpaces: translate(locale, 'catalog.account.product.classSpaces'),
    formationReady: translate(locale, 'catalog.account.product.formationReady'),
    formationFailed: translate(locale, 'catalog.account.product.formationFailed'),
    formationProgress: translate(locale, 'catalog.account.product.formationProgress'),
    formationClass: translate(locale, 'catalog.account.product.formationClass'),
    formationManager: translate(locale, 'catalog.account.product.formationManager'),
    formationGroup: translate(locale, 'catalog.account.product.formationGroup'),
    formationChannel: translate(locale, 'catalog.account.product.formationChannel'),
    formationReadyDescription: translate(
      locale,
      'catalog.account.product.formationReadyDescription',
    ),
    formationFailedDescription: translate(
      locale,
      'catalog.account.product.formationFailedDescription',
    ),
    formationProgressDescription: translate(
      locale,
      'catalog.account.product.formationProgressDescription',
    ),
    formationTracking: translate(locale, 'catalog.account.product.formationTracking'),
    openClass: translate(locale, 'catalog.account.product.openClass'),
    backToRequests: translate(locale, 'catalog.account.product.backToRequests'),
    trackPreparation: translate(locale, 'catalog.account.product.trackPreparation'),
    createChannel: translate(locale, 'catalog.account.product.createChannel'),
    creationContext: translate(locale, 'catalog.account.product.creationContext'),
    personalContext: translate(locale, 'catalog.account.product.personalContext'),
    staleData: translate(locale, 'catalog.account.product.staleData'),
    lastSuccessfulRead: translate(locale, 'catalog.account.product.lastSuccessfulRead'),
    saveReading: translate(locale, 'catalog.account.product.saveReading'),
    readingPreview: translate(locale, 'catalog.account.product.readingPreview'),
    readingPreviewText: translate(locale, 'catalog.account.product.readingPreviewText'),
    readingSaved: translate(locale, 'catalog.account.product.readingSaved'),
    readingStorageError: translate(locale, 'catalog.account.product.readingStorageError'),
    timeZone: translate(locale, 'catalog.account.product.timeZone'),
    tehranTimeZone: translate(locale, 'catalog.account.product.tehranTimeZone'),
    sessionTimeZoneHint: translate(locale, 'catalog.account.product.sessionTimeZoneHint'),
    contentSearch: translate(locale, 'catalog.account.product.contentSearch'),
    reviewSession: translate(locale, 'catalog.account.product.reviewSession'),
    selectCatalogItem: translate(locale, 'catalog.account.product.selectCatalogItem'),
    completeExamGradeTitle: translate(locale, 'catalog.account.product.completeExamGradeTitle'),
    completeExamGrade: translate(locale, 'catalog.account.product.completeExamGrade'),
    completeExamGradeDescription: translate(
      locale,
      'catalog.account.product.completeExamGradeDescription',
    ),
    totalGrade: translate(locale, 'catalog.account.product.totalGrade'),
    libraryMetadata: translate(locale, 'catalog.account.product.libraryMetadata'),
    noTeacher: translate(locale, 'catalog.account.product.noTeacher'),
    summaryUnavailable: translate(locale, 'catalog.account.product.summaryUnavailable'),
    conversations: translate(locale, 'catalog.account.product.conversations'),
    enrollments: translate(locale, 'catalog.account.product.enrollments'),
    teachers: translate(locale, 'catalog.account.product.teachers'),
    manageClasses: translate(locale, 'catalog.account.product.manageClasses'),
    context: translate(locale, 'catalog.account.product.context'),
    active: translate(locale, 'catalog.account.product.active'),
    account: translate(locale, 'catalog.account.product.account'),
    accountDescription: translate(locale, 'catalog.account.product.accountDescription'),
    spaces: translate(locale, 'catalog.account.product.spaces'),
    spacesDescription: translate(locale, 'catalog.account.product.spacesDescription'),
    sources: translate(locale, 'catalog.account.product.sources'),
    sourcesDescription: translate(locale, 'catalog.account.product.sourcesDescription'),
    privacy: translate(locale, 'catalog.account.product.privacy'),
    privacyDescription: translate(locale, 'catalog.account.product.privacyDescription'),
    settings: translate(locale, 'catalog.account.product.settings'),
    appearance: translate(locale, 'catalog.account.product.appearance'),
    appearanceDescription: translate(locale, 'catalog.account.product.appearanceDescription'),
    notificationsDescription: translate(locale, 'catalog.account.product.notificationsDescription'),
    securityDescription: translate(locale, 'catalog.account.product.securityDescription'),
    helpDescription: translate(locale, 'catalog.account.product.helpDescription'),
    inboxContext: translate(locale, 'catalog.account.product.inboxContext'),
    inboxDescription: translate(locale, 'catalog.account.product.inboxDescription'),
    savedProfile: translate(locale, 'catalog.account.product.savedProfile'),
    loginSubtitle: translate(locale, 'catalog.account.product.loginSubtitle'),
    codeDestination: translate(locale, 'catalog.account.product.codeDestination'),
    codeIntro: translate(locale, 'catalog.account.product.codeIntro'),
    welcomeTitle: translate(locale, 'catalog.account.product.welcomeTitle'),
    profileSubtitle: translate(locale, 'catalog.account.product.profileSubtitle'),
    contextBackPolicy: translate(locale, 'catalog.account.product.contextBackPolicy'),
    contextPagePolicy: translate(locale, 'catalog.account.product.contextPagePolicy'),
    appearanceProfile: translate(locale, 'catalog.account.product.appearanceProfile'),
    appearanceProfileDescription: translate(
      locale,
      'catalog.account.product.appearanceProfileDescription',
    ),
    accountSettingsDescription: translate(
      locale,
      'catalog.account.product.accountSettingsDescription',
    ),
    communication: translate(locale, 'catalog.account.product.communication'),
    communicationDescription: translate(locale, 'catalog.account.product.communicationDescription'),
    appearanceSettingsDescription: translate(
      locale,
      'catalog.account.product.appearanceSettingsDescription',
    ),
    security: translate(locale, 'catalog.account.product.security'),
    devicesDescription: translate(locale, 'catalog.account.product.devicesDescription'),
    billing: translate(locale, 'catalog.account.product.billing'),
    billingDescription: translate(locale, 'catalog.account.product.billingDescription'),
    systemDescription: translate(locale, 'catalog.account.product.systemDescription'),
    lightDescription: translate(locale, 'catalog.account.product.lightDescription'),
    darkDescription: translate(locale, 'catalog.account.product.darkDescription'),
    saveAppearance: translate(locale, 'catalog.account.product.saveAppearance'),
    appearancePolicy: translate(locale, 'catalog.account.product.appearancePolicy'),
  };
  const v5Parent = {
    parentRole: translate(locale, 'catalog.school.parent.parentRole'),
    chooseChild: translate(locale, 'catalog.school.parent.chooseChild'),
    selected: translate(locale, 'catalog.school.parent.selected'),
    activeRelation: translate(locale, 'catalog.school.parent.activeRelation'),
    endedRelation: translate(locale, 'catalog.school.parent.endedRelation'),
    childScopePolicy: translate(locale, 'catalog.school.parent.childScopePolicy'),
    children: translate(locale, 'catalog.school.parent.children'),
    program: translate(locale, 'catalog.school.parent.program'),
    results: translate(locale, 'catalog.school.parent.results'),
    assignments: translate(locale, 'catalog.school.parent.assignments'),
    exams: translate(locale, 'catalog.school.parent.exams'),
    resultTypes: translate(locale, 'catalog.school.parent.resultTypes'),
    upcoming: translate(locale, 'catalog.school.parent.upcoming'),
    today: translate(locale, 'catalog.school.parent.today'),
    followUp: translate(locale, 'catalog.school.parent.followUp'),
    attendance: translate(locale, 'catalog.school.parent.attendance'),
    assignmentFollowUp: translate(locale, 'catalog.school.parent.assignmentFollowUp'),
    publishedResults: translate(locale, 'catalog.school.parent.publishedResults'),
    guardianRelation: translate(locale, 'catalog.school.parent.guardianRelation'),
    presentOfTotal: (present: string, total: string) =>
      translate(locale, 'catalog.school.parent.presentOfTotal', {
        present: String(present),
        total: String(total),
      }),
    attendanceOfTotal: (present: string, total: string) =>
      translate(locale, 'catalog.school.parent.attendanceOfTotal', {
        present: String(present),
        total: String(total),
      }),
    scoreOf: (score: string, maximum: string) =>
      translate(locale, 'catalog.school.parent.scoreOf', {
        score: String(score),
        maximum: String(maximum),
      }),
    minutes: (minutes: string) =>
      translate(locale, 'catalog.school.parent.minutes', { minutes: String(minutes) }),
    authorizedChildInfo: (name: string, school: string) =>
      translate(locale, 'catalog.school.parent.authorizedChildInfo', {
        name: String(name),
        school: String(school),
      }),
    recordedPresence: (present: string) =>
      translate(locale, 'catalog.school.parent.recordedPresence', { present: String(present) }),
    availableActivities: (count: string) =>
      translate(locale, 'catalog.school.parent.availableActivities', { count: String(count) }),
    authorizedRelation: (name: string) =>
      translate(locale, 'catalog.school.parent.authorizedRelation', { name: String(name) }),
    selectedChild: translate(locale, 'catalog.school.parent.selectedChild'),
    school: translate(locale, 'catalog.school.parent.school'),
    child: translate(locale, 'catalog.school.parent.child'),
    noUpcomingSession: translate(locale, 'catalog.school.parent.noUpcomingSession'),
    noPublishedResult: translate(locale, 'catalog.school.parent.noPublishedResult'),
    releasedResult: translate(locale, 'catalog.school.parent.releasedResult'),
    unreleasedResult: translate(locale, 'catalog.school.parent.unreleasedResult'),
    waiting: translate(locale, 'catalog.school.parent.waiting'),
    resultPolicy: translate(locale, 'catalog.school.parent.resultPolicy'),
    changedAccess: translate(locale, 'catalog.school.parent.changedAccess'),
    changedRelation: translate(locale, 'catalog.school.parent.changedRelation'),
    changedRelationPolicy: translate(locale, 'catalog.school.parent.changedRelationPolicy'),
    backToChildren: translate(locale, 'catalog.school.parent.backToChildren'),
    childActivities: translate(locale, 'catalog.school.parent.childActivities'),
  };
  const v5Notifications = {
    categoryTitle: (category: string) =>
      translate(locale, 'catalog.notifications.center.categoryTitle', {
        category: String(category),
      }),
    saveAssignments: translate(locale, 'catalog.notifications.center.saveAssignments'),
    pushHint: translate(locale, 'catalog.notifications.center.pushHint'),
    smsHint: translate(locale, 'catalog.notifications.center.smsHint'),
    quietHours: translate(locale, 'catalog.notifications.center.quietHours'),
    quietHint: translate(locale, 'catalog.notifications.center.quietHint'),
    enabled: translate(locale, 'catalog.notifications.center.enabled'),
    disabled: translate(locale, 'catalog.notifications.center.disabled'),
    tehran: translate(locale, 'catalog.notifications.center.tehran'),
  };
  const v5NotificationDevices = {
    title: translate(locale, 'catalog.notifications.devices.title'),
    devices: translate(locale, 'catalog.notifications.devices.devices'),
    current: translate(locale, 'catalog.notifications.devices.current'),
    browser: translate(locale, 'catalog.notifications.devices.browser'),
    android: translate(locale, 'catalog.notifications.devices.android'),
    ios: translate(locale, 'catalog.notifications.devices.ios'),
    account: (name: string | null) =>
      name
        ? translate(locale, 'catalog.notifications.devices.account', { name: String(name) })
        : translate(locale, 'catalog.notifications.devices.accountVariant2'),
    status: translate(locale, 'catalog.notifications.devices.status'),
    defaultPermission: translate(locale, 'catalog.notifications.devices.defaultPermission'),
    denied: translate(locale, 'catalog.notifications.devices.denied'),
    deniedPolicy: translate(locale, 'catalog.notifications.devices.deniedPolicy'),
    permissionPolicy: translate(locale, 'catalog.notifications.devices.permissionPolicy'),
    enable: translate(locale, 'catalog.notifications.devices.enable'),
    guide: translate(locale, 'catalog.notifications.devices.guide'),
    guideTitle: translate(locale, 'catalog.notifications.devices.guideTitle'),
    guideIntro: translate(locale, 'catalog.notifications.devices.guideIntro'),
    chrome: translate(locale, 'catalog.notifications.devices.chrome'),
    firefox: translate(locale, 'catalog.notifications.devices.firefox'),
    safari: translate(locale, 'catalog.notifications.devices.safari'),
    chromeHelp: translate(locale, 'catalog.notifications.devices.chromeHelp'),
    firefoxHelp: translate(locale, 'catalog.notifications.devices.firefoxHelp'),
    safariHelp: translate(locale, 'catalog.notifications.devices.safariHelp'),
    unsupported: translate(locale, 'catalog.notifications.devices.unsupported'),
    preparing: translate(locale, 'catalog.notifications.devices.preparing'),
    granted: translate(locale, 'catalog.notifications.devices.granted'),
    registered: translate(locale, 'catalog.notifications.devices.registered'),
    webRegistered: translate(locale, 'catalog.notifications.devices.webRegistered'),
    deviceRegistered: translate(locale, 'catalog.notifications.devices.deviceRegistered'),
    active: translate(locale, 'catalog.notifications.devices.active'),
    inactive: translate(locale, 'catalog.notifications.devices.inactive'),
    refresh: translate(locale, 'catalog.notifications.devices.refresh'),
    storage: translate(locale, 'catalog.notifications.devices.storage'),
    key: translate(locale, 'catalog.notifications.devices.key'),
    subscription: translate(locale, 'catalog.notifications.devices.subscription'),
    unconfirmed: translate(locale, 'catalog.notifications.devices.unconfirmed'),
    serviceUnavailable: vnext.pushUnavailable,
    uncertain: translate(locale, 'catalog.notifications.devices.uncertain'),
    unknownRegistration: translate(locale, 'catalog.notifications.devices.unknownRegistration'),
    deleteTitle: translate(locale, 'catalog.notifications.devices.deleteTitle'),
    deletePolicy: translate(locale, 'catalog.notifications.devices.deletePolicy'),
    destination: translate(locale, 'catalog.notifications.devices.destination'),
    delete: translate(locale, 'catalog.notifications.devices.delete'),
    removed: translate(locale, 'catalog.notifications.devices.removed'),
    empty: translate(locale, 'catalog.notifications.devices.empty'),
    emptyPage: translate(locale, 'catalog.notifications.devices.emptyPage'),
    listPolicy: translate(locale, 'catalog.notifications.devices.listPolicy'),
    changed: translate(locale, 'catalog.notifications.devices.changed'),
    noLongerActive: translate(locale, 'catalog.notifications.devices.noLongerActive'),
    lastSeen: translate(locale, 'catalog.notifications.devices.lastSeen'),
    created: translate(locale, 'catalog.notifications.devices.created'),
    preferenceTitle: translate(locale, 'catalog.notifications.devices.preferenceTitle'),
    permissionOff: translate(locale, 'catalog.notifications.devices.permissionOff'),
    accountOn: translate(locale, 'catalog.notifications.devices.accountOn'),
    accountOff: translate(locale, 'catalog.notifications.devices.accountOff'),
    bothNeeded: translate(locale, 'catalog.notifications.devices.bothNeeded'),
    preferences: translate(locale, 'catalog.notifications.devices.preferences'),
    reviewPreference: translate(locale, 'catalog.notifications.devices.reviewPreference'),
  };
  const timeInput = {
    tehran: v5Notifications.tehran,
    invalidTime: translate(locale, 'catalog.controls.time.invalidTime'),
    timeFormatHint: translate(locale, 'catalog.controls.time.timeFormatHint'),
  };
  const v5ScheduleRules = {
    details: translate(locale, 'catalog.school.scheduleRules.details'),
    range: translate(locale, 'catalog.school.scheduleRules.range'),
    next: translate(locale, 'catalog.school.scheduleRules.next'),
    create: translate(locale, 'catalog.school.scheduleRules.create'),
    reviewChange: translate(locale, 'catalog.school.scheduleRules.reviewChange'),
    change: translate(locale, 'catalog.school.scheduleRules.change'),
    saveChange: translate(locale, 'catalog.school.scheduleRules.saveChange'),
    day: translate(locale, 'catalog.school.scheduleRules.day'),
    time: translate(locale, 'catalog.school.scheduleRules.time'),
    duration: translate(locale, 'catalog.school.scheduleRules.duration'),
    durationUnit: translate(locale, 'catalog.school.scheduleRules.durationUnit'),
    zone: translate(locale, 'catalog.school.scheduleRules.zone'),
    title: translate(locale, 'catalog.school.scheduleRules.title'),
    link: translate(locale, 'catalog.school.scheduleRules.link'),
    inPerson: translate(locale, 'catalog.school.scheduleRules.inPerson'),
    zoneNote: translate(locale, 'catalog.school.scheduleRules.zoneNote'),
    reviewed: translate(locale, 'catalog.school.scheduleRules.reviewed'),
    apply: translate(locale, 'catalog.school.scheduleRules.apply'),
    beforeTime: translate(locale, 'catalog.school.scheduleRules.beforeTime'),
    afterTime: translate(locale, 'catalog.school.scheduleRules.afterTime'),
    changeNote: translate(locale, 'catalog.school.scheduleRules.changeNote'),
    applyInvalid: translate(locale, 'catalog.school.scheduleRules.applyInvalid'),
  };
  const v5Lessons = {
    create: translate(locale, 'catalog.school.lessons.create'),
    edit: translate(locale, 'catalog.school.lessons.edit'),
    title: translate(locale, 'catalog.school.lessons.title'),
    body: translate(locale, 'catalog.school.lessons.body'),
    editTitle: translate(locale, 'catalog.school.lessons.editTitle'),
    editBody: translate(locale, 'catalog.school.lessons.editBody'),
    order: translate(locale, 'catalog.school.lessons.order'),
    invalidOrder: translate(locale, 'catalog.school.lessons.invalidOrder'),
    addAttachment: translate(locale, 'catalog.school.lessons.addAttachment'),
    fileHint: translate(locale, 'catalog.school.lessons.fileHint'),
    save: translate(locale, 'catalog.school.lessons.save'),
    review: translate(locale, 'catalog.school.lessons.review'),
    draft: translate(locale, 'catalog.school.lessons.draft'),
    draftPolicy: translate(locale, 'catalog.school.lessons.draftPolicy'),
    publishTitle: translate(locale, 'catalog.school.lessons.publishTitle'),
    publish: translate(locale, 'catalog.school.lessons.publish'),
    reviewed: translate(locale, 'catalog.school.lessons.reviewed'),
    sequence: translate(locale, 'catalog.school.lessons.sequence'),
    lessonSequence: (value: string) =>
      translate(locale, 'catalog.school.lessons.lessonSequence', { value: String(value) }),
    attachment: translate(locale, 'catalog.school.lessons.attachment'),
    noAttachments: translate(locale, 'catalog.school.lessons.noAttachments'),
    readyFiles: (value: string) =>
      translate(locale, 'catalog.school.lessons.readyFiles', { value: String(value) }),
    authorizedMembers: (value: string) =>
      translate(locale, 'catalog.school.lessons.authorizedMembers', { value: String(value) }),
    filesUnavailable: translate(locale, 'catalog.school.lessons.filesUnavailable'),
  };
  const v5ClassMembers = {
    membersTitle: translate(locale, 'catalog.school.members.membersTitle'),
    teaching: translate(locale, 'catalog.school.members.teaching'),
    teachingMember: (name: string) =>
      translate(locale, 'catalog.school.members.teachingMember', { name: String(name) }),
    noTeacherResponsibility: translate(locale, 'catalog.school.members.noTeacherResponsibility'),
    info: translate(locale, 'catalog.school.members.info'),
    infoHint: translate(locale, 'catalog.school.members.infoHint'),
    related: translate(locale, 'catalog.school.members.related'),
    relatedHint: translate(locale, 'catalog.school.members.relatedHint'),
    roles: translate(locale, 'catalog.school.members.roles'),
    roleTitle: (name: string) =>
      translate(locale, 'catalog.school.members.roleTitle', { name: String(name) }),
    permissionsTitle: (name: string) =>
      translate(locale, 'catalog.school.members.permissionsTitle', { name: String(name) }),
    summaryTitle: translate(locale, 'catalog.school.members.summaryTitle'),
    dualTitle: translate(locale, 'catalog.school.members.dualTitle'),
    localMember: translate(locale, 'catalog.school.members.localMember'),
    learner: translate(locale, 'catalog.school.members.learner'),
    learnerHint: translate(locale, 'catalog.school.members.learnerHint'),
    teacher: translate(locale, 'catalog.school.members.teacher'),
    teacherHint: translate(locale, 'catalog.school.members.teacherHint'),
    manager: translate(locale, 'catalog.school.members.manager'),
    managerHint: translate(locale, 'catalog.school.members.managerHint'),
    saveRoles: translate(locale, 'catalog.school.members.saveRoles'),
    reason: translate(locale, 'catalog.school.members.reason'),
    reasonRequired: translate(locale, 'catalog.school.members.reasonRequired'),
    permissionReason: translate(locale, 'catalog.school.members.permissionReason'),
    reviewPermissions: translate(locale, 'catalog.school.members.reviewPermissions'),
    assignment: translate(locale, 'catalog.school.members.assignment'),
    exam: translate(locale, 'catalog.school.members.exam'),
    grade: translate(locale, 'catalog.school.members.grade'),
    classOnly: translate(locale, 'catalog.school.members.classOnly'),
    privateAnswers: translate(locale, 'catalog.school.members.privateAnswers'),
    savePermissions: translate(locale, 'catalog.school.members.savePermissions'),
    rolePolicy: translate(locale, 'catalog.school.members.rolePolicy'),
    changed: translate(locale, 'catalog.school.members.changed'),
    reviewLatest: translate(locale, 'catalog.school.members.reviewLatest'),
    refresh: translate(locale, 'catalog.school.members.refresh'),
    end: translate(locale, 'catalog.school.members.end'),
    endTitle: (name: string) =>
      translate(locale, 'catalog.school.members.endTitle', { name: String(name) }),
    endPolicy: translate(locale, 'catalog.school.members.endPolicy'),
    revoke: translate(locale, 'catalog.school.members.revoke'),
    revokeAction: translate(locale, 'catalog.school.members.revokeAction'),
    revokePolicy: translate(locale, 'catalog.school.members.revokePolicy'),
    endTeacher: translate(locale, 'catalog.school.members.endTeacher'),
    teacherTitle: translate(locale, 'catalog.school.members.teacherTitle'),
    teacherPolicy: translate(locale, 'catalog.school.members.teacherPolicy'),
    currentTeacher: translate(locale, 'catalog.school.members.currentTeacher'),
    responsibleManager: translate(locale, 'catalog.school.members.responsibleManager'),
    ended: translate(locale, 'catalog.school.members.ended'),
    endedAt: translate(locale, 'catalog.school.members.endedAt'),
    joinedAt: translate(locale, 'catalog.school.members.joinedAt'),
    noEffectivePermissions: translate(locale, 'catalog.school.members.noEffectivePermissions'),
    searchPolicy: translate(locale, 'catalog.school.members.searchPolicy'),
    searchHint: translate(locale, 'catalog.school.members.searchHint'),
    emptyPage: translate(locale, 'catalog.school.members.emptyPage'),
  };
  const aiIntegration = {
    normalQuota: translate(locale, 'catalog.assistant.errors.normalQuota'),
    schoolQuota: translate(locale, 'catalog.assistant.errors.schoolQuota'),
    chooseQuota: translate(locale, 'catalog.assistant.errors.chooseQuota'),
    context: translate(locale, 'catalog.assistant.errors.context'),
    unavailableTitle: translate(locale, 'catalog.assistant.errors.unavailableTitle'),
    done: translate(locale, 'catalog.assistant.errors.done'),
    tools: translate(locale, 'catalog.assistant.errors.tools'),
    operation: translate(locale, 'catalog.assistant.errors.operation'),
    operations: {
      chat: translate(locale, 'catalog.assistant.errors.operations.chat'),
      analysis: translate(locale, 'catalog.assistant.errors.operations.analysis'),
      plan: translate(locale, 'catalog.assistant.errors.operations.plan'),
      homework: translate(locale, 'catalog.assistant.errors.operations.homework'),
      exam: translate(locale, 'catalog.assistant.errors.operations.exam'),
      child: translate(locale, 'catalog.assistant.errors.operations.child'),
      teacherClass: translate(locale, 'catalog.assistant.errors.operations.teacherClass'),
      activities: translate(locale, 'catalog.assistant.errors.operations.activities'),
      school: translate(locale, 'catalog.assistant.errors.operations.school'),
      managerClass: translate(locale, 'catalog.assistant.errors.operations.managerClass'),
    },
    payer: translate(locale, 'catalog.assistant.errors.payer'),
    choosePayer: translate(locale, 'catalog.assistant.errors.choosePayer'),
    payers: {
      Organization: translate(locale, 'catalog.assistant.errors.payers.organization'),
      Individual: translate(locale, 'catalog.assistant.errors.payers.individual'),
      FreeTrial: translate(locale, 'catalog.assistant.errors.payers.freeTrial'),
    },
    payerRequired: translate(locale, 'catalog.assistant.errors.payerRequired'),
    payerPolicy: translate(locale, 'catalog.assistant.errors.payerPolicy'),
    send: translate(locale, 'catalog.assistant.errors.send'),
    sending: translate(locale, 'catalog.assistant.errors.sending'),
    retry: translate(locale, 'catalog.assistant.errors.retry'),
    newRequest: translate(locale, 'catalog.assistant.errors.newRequest'),
    editQuestion: translate(locale, 'catalog.assistant.errors.editQuestion'),
    credit: translate(locale, 'catalog.assistant.errors.credit'),
    checkingCredit: translate(locale, 'catalog.assistant.errors.checkingCredit'),
    creditRemaining: translate(locale, 'catalog.assistant.errors.creditRemaining'),
    creditAvailable: translate(locale, 'catalog.assistant.errors.creditAvailable'),
    creditCheckFailed: translate(locale, 'catalog.assistant.errors.creditCheckFailed'),
    refreshCredit: translate(locale, 'catalog.assistant.errors.refreshCredit'),
    quotaExceeded: translate(locale, 'catalog.assistant.errors.quotaExceeded'),
    savedQuestion: translate(locale, 'catalog.assistant.errors.savedQuestion'),
    changeRequest: translate(locale, 'catalog.assistant.errors.changeRequest'),
    uncertain: translate(locale, 'catalog.assistant.errors.uncertain'),
    wait: translate(locale, 'catalog.assistant.errors.wait'),
    question: translate(locale, 'catalog.assistant.errors.question'),
    goals: translate(locale, 'catalog.assistant.errors.goals'),
    minutes: translate(locale, 'catalog.assistant.errors.minutes'),
    notes: translate(locale, 'catalog.assistant.errors.notes'),
    objective: translate(locale, 'catalog.assistant.errors.objective'),
    materials: translate(locale, 'catalog.assistant.errors.materials'),
    class: translate(locale, 'catalog.assistant.errors.class'),
    chooseClass: translate(locale, 'catalog.assistant.errors.chooseClass'),
    assignment: translate(locale, 'catalog.assistant.errors.assignment'),
    chooseAssignment: translate(locale, 'catalog.assistant.errors.chooseAssignment'),
    exam: translate(locale, 'catalog.assistant.errors.exam'),
    chooseExam: translate(locale, 'catalog.assistant.errors.chooseExam'),
    resourceRequired: translate(locale, 'catalog.assistant.errors.resourceRequired'),
    childRequired: translate(locale, 'catalog.assistant.errors.childRequired'),
    result: translate(locale, 'catalog.assistant.errors.result'),
    reviewAnswer: translate(locale, 'catalog.assistant.errors.reviewAnswer'),
    subscriptionInactive: translate(locale, 'catalog.assistant.errors.subscriptionInactive'),
    contextNotAllowed: translate(locale, 'catalog.assistant.errors.contextNotAllowed'),
    recommendations: translate(locale, 'catalog.assistant.errors.recommendations'),
    strengths: translate(locale, 'catalog.assistant.errors.strengths'),
    risks: translate(locale, 'catalog.assistant.errors.risks'),
    steps: translate(locale, 'catalog.assistant.errors.steps'),
    hints: translate(locale, 'catalog.assistant.errors.hints'),
    priorities: translate(locale, 'catalog.assistant.errors.priorities'),
    planItems: translate(locale, 'catalog.assistant.errors.planItems'),
    activities: translate(locale, 'catalog.assistant.errors.activities'),
    attention: translate(locale, 'catalog.assistant.errors.attention'),
    upcoming: translate(locale, 'catalog.assistant.errors.upcoming'),
    sources: translate(locale, 'catalog.assistant.errors.sources'),
    empty: translate(locale, 'catalog.assistant.errors.empty'),
    insufficient: translate(locale, 'catalog.assistant.errors.insufficient'),
    page: translate(locale, 'catalog.assistant.errors.page'),
    version: translate(locale, 'catalog.assistant.errors.version'),
    retrieval: translate(locale, 'catalog.assistant.errors.retrieval'),
    answer: translate(locale, 'catalog.assistant.errors.answer'),
    mode: translate(locale, 'catalog.assistant.errors.mode'),
    privacy: translate(locale, 'catalog.assistant.errors.privacy'),
    serviceUnavailable: translate(locale, 'catalog.assistant.errors.serviceUnavailable'),
    citationInvalid: translate(locale, 'catalog.assistant.errors.citationInvalid'),
    quota: translate(locale, 'catalog.assistant.errors.quota'),
    knowledge: translate(locale, 'catalog.assistant.errors.knowledge'),
    status: translate(locale, 'catalog.assistant.errors.status'),
    reason: translate(locale, 'catalog.assistant.errors.reason'),
    ingest: translate(locale, 'catalog.assistant.errors.ingest'),
    reindex: translate(locale, 'catalog.assistant.errors.reindex'),
    supersede: translate(locale, 'catalog.assistant.errors.supersede'),
    delete: translate(locale, 'catalog.assistant.errors.delete'),
    confirmLifecycle: translate(locale, 'catalog.assistant.errors.confirmLifecycle'),
    refresh: translate(locale, 'catalog.assistant.errors.refresh'),
    reviewVersion: translate(locale, 'catalog.assistant.errors.reviewVersion'),
    adoptVersion: translate(locale, 'catalog.assistant.errors.adoptVersion'),
    lifecycleAccepted: translate(locale, 'catalog.assistant.errors.lifecycleAccepted'),
    knowledgeStates: {
      NotIngested: translate(locale, 'catalog.assistant.errors.knowledgeStates.notIngested'),
      Queued: translate(locale, 'catalog.assistant.errors.knowledgeStates.queued'),
      Extracting: translate(locale, 'catalog.assistant.errors.knowledgeStates.extracting'),
      OCR: translate(locale, 'catalog.assistant.errors.knowledgeStates.oCR'),
      Normalizing: translate(locale, 'catalog.assistant.errors.knowledgeStates.normalizing'),
      Chunking: translate(locale, 'catalog.assistant.errors.knowledgeStates.chunking'),
      Embedding: translate(locale, 'catalog.assistant.errors.knowledgeStates.embedding'),
      Indexing: translate(locale, 'catalog.assistant.errors.knowledgeStates.indexing'),
      Ready: translate(locale, 'catalog.assistant.errors.knowledgeStates.ready'),
      ExtractFailed: translate(locale, 'catalog.assistant.errors.knowledgeStates.extractFailed'),
      OcrFailed: translate(locale, 'catalog.assistant.errors.knowledgeStates.ocrFailed'),
      ChunkFailed: translate(locale, 'catalog.assistant.errors.knowledgeStates.chunkFailed'),
      EmbeddingFailed: translate(
        locale,
        'catalog.assistant.errors.knowledgeStates.embeddingFailed',
      ),
      IndexFailed: translate(locale, 'catalog.assistant.errors.knowledgeStates.indexFailed'),
      Superseded: translate(locale, 'catalog.assistant.errors.knowledgeStates.superseded'),
      Deleted: translate(locale, 'catalog.assistant.errors.knowledgeStates.deleted'),
      ReindexRequired: translate(
        locale,
        'catalog.assistant.errors.knowledgeStates.reindexRequired',
      ),
    },
  };
  const sourceWorkspace = {
    contentHint: translate(locale, 'catalog.resources.workspace.contentHint'),
    versionHint: translate(locale, 'catalog.resources.workspace.versionHint'),
    visibilityHint: translate(locale, 'catalog.resources.workspace.visibilityHint'),
  };
  const paymentCopy = {
    retryOrder: translate(locale, 'catalog.billing.payment.retryOrder'),
    title: translate(locale, 'catalog.billing.payment.title'),
    orders: translate(locale, 'catalog.billing.payment.orders'),
    order: translate(locale, 'catalog.billing.payment.order'),
    amount: translate(locale, 'catalog.billing.payment.amount'),
    attempt: translate(locale, 'catalog.billing.payment.attempt'),
    start: translate(locale, 'catalog.billing.payment.start'),
    startTitle: translate(locale, 'catalog.billing.payment.startTitle'),
    startDescription: translate(locale, 'catalog.billing.payment.startDescription'),
    retryStart: translate(locale, 'catalog.billing.payment.retryStart'),
    openGateway: translate(locale, 'catalog.billing.payment.openGateway'),
    recover: translate(locale, 'catalog.billing.payment.recover'),
    refresh: translate(locale, 'catalog.billing.payment.refresh'),
    receipt: translate(locale, 'catalog.billing.payment.receipt'),
    receiptTitle: translate(locale, 'catalog.billing.payment.receiptTitle'),
    unavailable: translate(locale, 'catalog.billing.payment.unavailable'),
    quoteRequired: translate(locale, 'catalog.billing.payment.quoteRequired'),
    uncertain: translate(locale, 'catalog.billing.payment.uncertain'),
    paid: translate(locale, 'catalog.billing.payment.paid'),
    orderPending: translate(locale, 'catalog.billing.payment.orderPending'),
    cancelled: translate(locale, 'catalog.billing.payment.cancelled'),
    verificationPending: translate(locale, 'catalog.billing.payment.verificationPending'),
    mismatch: translate(locale, 'catalog.billing.payment.mismatch'),
    failed: translate(locale, 'catalog.billing.payment.failed'),
    storageUnavailable: translate(locale, 'catalog.billing.payment.storageUnavailable'),
    returned: translate(locale, 'catalog.billing.payment.returned'),
    providerReference: translate(locale, 'catalog.billing.payment.providerReference'),
    settlementReference: translate(locale, 'catalog.billing.payment.settlementReference'),
    paidAt: translate(locale, 'catalog.billing.payment.paidAt'),
    notStarted: translate(locale, 'catalog.billing.payment.notStarted'),
    statuses: {
      Created: translate(locale, 'catalog.billing.payment.statuses.created'),
      Initiating: translate(locale, 'catalog.billing.payment.statuses.initiating'),
      PendingVerification: translate(
        locale,
        'catalog.billing.payment.statuses.pendingVerification',
      ),
      Unknown: translate(locale, 'catalog.billing.payment.statuses.unknown'),
      Failed: translate(locale, 'catalog.billing.payment.statuses.failed'),
      Succeeded: translate(locale, 'catalog.billing.payment.statuses.succeeded'),
    },
    fulfillment: {
      NotStarted: translate(locale, 'catalog.billing.payment.fulfillment.notStarted'),
      SubscriptionActivationPending: translate(
        locale,
        'catalog.billing.payment.fulfillment.subscriptionActivationPending',
      ),
      SubscriptionActivated: translate(
        locale,
        'catalog.billing.payment.fulfillment.subscriptionActivated',
      ),
      ProvisioningPending: translate(
        locale,
        'catalog.billing.payment.fulfillment.provisioningPending',
      ),
      ProvisioningCompleted: translate(
        locale,
        'catalog.billing.payment.fulfillment.provisioningCompleted',
      ),
      ProvisioningNeedsAttention: translate(
        locale,
        'catalog.billing.payment.fulfillment.provisioningNeedsAttention',
      ),
    },
  } as const;
  const v101Ui = {
    save: translate(locale, 'catalog.assistant.billing.save'),
    phonePlaceholder: translate(locale, 'catalog.assistant.billing.phonePlaceholder'),
    phoneExample: translate(locale, 'catalog.assistant.billing.phoneExample'),
    newPhone: translate(locale, 'catalog.assistant.billing.newPhone'),
    phoneChangeLead: translate(locale, 'catalog.assistant.billing.phoneChangeLead'),
    phoneIdentityHint: translate(locale, 'catalog.assistant.billing.phoneIdentityHint'),
    phoneVerifyHint: translate(locale, 'catalog.assistant.billing.phoneVerifyHint'),
    phoneTransferPolicy: translate(locale, 'catalog.assistant.billing.phoneTransferPolicy'),
    phoneChangeAction: translate(locale, 'catalog.assistant.billing.phoneChangeAction'),
    phoneChangeHint: translate(locale, 'catalog.assistant.billing.phoneChangeHint'),
    phoneChanged: translate(locale, 'catalog.assistant.billing.phoneChanged'),
    codeSent: translate(locale, 'catalog.assistant.billing.codeSent'),
    codeExpired: translate(locale, 'catalog.assistant.billing.codeExpired'),
    notificationUnavailable: translate(locale, 'catalog.assistant.billing.notificationUnavailable'),
    profileSettingsHint: translate(locale, 'catalog.assistant.billing.profileSettingsHint'),
    notificationCenterHint: translate(locale, 'catalog.assistant.billing.notificationCenterHint'),
    supportLead: translate(locale, 'catalog.assistant.billing.supportLead'),
    supportHint: translate(locale, 'catalog.assistant.billing.supportHint'),
    newTicket: translate(locale, 'catalog.assistant.billing.newTicket'),
    myTickets: translate(locale, 'catalog.assistant.billing.myTickets'),
    noTickets: translate(locale, 'catalog.assistant.billing.noTickets'),
    ticketSubject: translate(locale, 'catalog.assistant.billing.ticketSubject'),
    ticketCategory: translate(locale, 'catalog.assistant.billing.ticketCategory'),
    ticketBody: translate(locale, 'catalog.assistant.billing.ticketBody'),
    ticketReply: translate(locale, 'catalog.assistant.billing.ticketReply'),
    sendTicket: translate(locale, 'catalog.assistant.billing.sendTicket'),
    sendReply: translate(locale, 'catalog.assistant.billing.sendReply'),
    ticketOlderMessages: translate(locale, 'catalog.assistant.billing.ticketOlderMessages'),
    retry: translate(locale, 'catalog.assistant.billing.retry'),
    reviewDraft: translate(locale, 'catalog.assistant.billing.reviewDraft'),
    uncertainTicket: translate(locale, 'catalog.assistant.billing.uncertainTicket'),
    cannotSaveIntent: translate(locale, 'catalog.assistant.billing.cannotSaveIntent'),
    ticketStatuses: {
      Open: translate(locale, 'catalog.assistant.billing.ticketStatuses.open'),
      InProgress: translate(locale, 'catalog.assistant.billing.ticketStatuses.inProgress'),
      WaitingForUser: translate(locale, 'catalog.assistant.billing.ticketStatuses.waitingForUser'),
      WaitingForSupport: translate(
        locale,
        'catalog.assistant.billing.ticketStatuses.waitingForSupport',
      ),
      Resolved: translate(locale, 'catalog.assistant.billing.ticketStatuses.resolved'),
    },
    bio: translate(locale, 'catalog.assistant.billing.bio'),
    bioHint: translate(locale, 'catalog.assistant.billing.bioHint'),
    bioTooLong: translate(locale, 'catalog.assistant.billing.bioTooLong'),
    serviceUpdates: translate(locale, 'catalog.assistant.billing.serviceUpdates'),
    unmetered: translate(locale, 'catalog.assistant.billing.unmetered'),
    personalAssistant: translate(locale, 'catalog.assistant.billing.personalAssistant'),
    schoolAssistant: translate(locale, 'catalog.assistant.billing.schoolAssistant'),
    assistantContext: translate(locale, 'catalog.assistant.billing.assistantContext'),
    assistantContextHint: translate(locale, 'catalog.assistant.billing.assistantContextHint'),
    contextUnavailable: translate(locale, 'catalog.assistant.billing.contextUnavailable'),
    paymentsDeferred: translate(locale, 'catalog.assistant.billing.paymentsDeferred'),
    quotePreview: translate(locale, 'catalog.assistant.billing.quotePreview'),
  } as const;
  const serverAlignedUi = {
    activeWorkspace: translate(locale, 'catalog.account.services.activeWorkspace'),
    role: translate(locale, 'catalog.account.services.role'),
    newSchoolContent: translate(locale, 'catalog.account.services.newSchoolContent'),
    schoolMembers: translate(locale, 'catalog.account.services.schoolMembers'),
    schoolMembersDescription: translate(
      locale,
      'catalog.account.services.schoolMembersDescription',
    ),
    schoolStructure: translate(locale, 'catalog.account.services.schoolStructure'),
    schoolStructureDescription: translate(
      locale,
      'catalog.account.services.schoolStructureDescription',
    ),
    schoolCapacity: translate(locale, 'catalog.account.services.schoolCapacity'),
    schoolCapacityDescription: translate(
      locale,
      'catalog.account.services.schoolCapacityDescription',
    ),
    phonePlaceholder: translate(locale, 'catalog.account.services.phonePlaceholder'),
    otpPlaceholder: translate(locale, 'catalog.account.services.otpPlaceholder'),
    loginTitle: translate(locale, 'catalog.account.services.loginTitle'),
    loginPhoneHeading: translate(locale, 'catalog.account.services.loginPhoneHeading'),
    todayTitle: translate(locale, 'catalog.account.services.todayTitle'),
    teacherDashboard: translate(locale, 'catalog.account.services.teacherDashboard'),
    managerDashboard: translate(locale, 'catalog.account.services.managerDashboard'),
    childDashboard: translate(locale, 'catalog.account.services.childDashboard'),
    schoolGreeting: (name: string) =>
      translate(locale, 'catalog.account.services.schoolGreeting', { name: String(name) }),
    dayIntro: translate(locale, 'catalog.account.services.dayIntro'),
    teacherDay: translate(locale, 'catalog.account.services.teacherDay'),
    teacherDayIntro: translate(locale, 'catalog.account.services.teacherDayIntro'),
    activeClasses: translate(locale, 'catalog.account.services.activeClasses'),
    pendingAssignments: translate(locale, 'catalog.account.services.pendingAssignments'),
    upcomingExams: translate(locale, 'catalog.account.services.upcomingExams'),
    recordedAttendance: translate(locale, 'catalog.account.services.recordedAttendance'),
    upcomingSessions: translate(locale, 'catalog.account.services.upcomingSessions'),
    pendingAssessments: translate(locale, 'catalog.account.services.pendingAssessments'),
    pendingExamAssessments: translate(locale, 'catalog.account.services.pendingExamAssessments'),
    pendingInvitations: translate(locale, 'catalog.account.services.pendingInvitations'),
    chooseConversation: translate(locale, 'catalog.account.services.chooseConversation'),
    assistantTitle: translate(locale, 'catalog.account.services.assistantTitle'),
    addSource: translate(locale, 'catalog.account.services.addSource'),
    assistantStart: translate(locale, 'catalog.account.services.assistantStart'),
    assistantIntro: translate(locale, 'catalog.account.services.assistantIntro'),
    profileTitle: translate(locale, 'catalog.account.services.profileTitle'),
    accountServices: translate(locale, 'catalog.account.services.accountServices'),
    preferences: translate(locale, 'catalog.account.services.preferences'),
    planUsage: translate(locale, 'catalog.account.services.planUsage'),
    planDescription: translate(locale, 'catalog.account.services.planDescription'),
    payments: translate(locale, 'catalog.account.services.payments'),
    paymentsDescription: translate(locale, 'catalog.account.services.paymentsDescription'),
    helpInstall: translate(locale, 'catalog.account.services.helpInstall'),
    helpInstallDescription: translate(locale, 'catalog.account.services.helpInstallDescription'),
    independentClasses: translate(locale, 'catalog.account.services.independentClasses'),
    classRequest: translate(locale, 'catalog.account.services.classRequest'),
    followMembership: translate(locale, 'catalog.account.services.followMembership'),
    titleCounterLimit: translate(locale, 'catalog.account.services.titleCounterLimit'),
    purposeCounterLimit: translate(locale, 'catalog.account.services.purposeCounterLimit'),
    descriptionCounterLimit: translate(locale, 'catalog.account.services.descriptionCounterLimit'),
    requestSpecifications: translate(locale, 'catalog.account.services.requestSpecifications'),
    requestReview: translate(locale, 'catalog.account.services.requestReview'),
    requestFormTitle: translate(locale, 'catalog.account.services.requestFormTitle'),
    requestPurpose: translate(locale, 'catalog.account.services.requestPurpose'),
    requestPurposeHint: translate(locale, 'catalog.account.services.requestPurposeHint'),
    requestDescription: translate(locale, 'catalog.account.services.requestDescription'),
    requestDescriptionHint: translate(locale, 'catalog.account.services.requestDescriptionHint'),
    requestTitleHint: translate(locale, 'catalog.account.services.requestTitleHint'),
    requestManager: translate(locale, 'catalog.account.services.requestManager'),
    requestManagerHint: translate(locale, 'catalog.account.services.requestManagerHint'),
    requestTeacher: translate(locale, 'catalog.account.services.requestTeacher'),
    requestBeforeSend: translate(locale, 'catalog.account.services.requestBeforeSend'),
    requestNameError: translate(locale, 'catalog.account.services.requestNameError'),
    requestPurposeError: translate(locale, 'catalog.account.services.requestPurposeError'),
    requestDescriptionError: translate(locale, 'catalog.account.services.requestDescriptionError'),
  };
  const messengerPdf = {
    mentionPeople: translate(locale, 'catalog.messages.operations.mentionPeople'),
    noMentionMembers: translate(locale, 'catalog.messages.operations.noMentionMembers'),
    systemMessage: translate(locale, 'catalog.messages.operations.systemMessage'),
    online: translate(locale, 'catalog.messages.operations.online'),
    recently: translate(locale, 'catalog.messages.operations.recently'),
    personal: translate(locale, 'catalog.messages.operations.personal'),
    group: translate(locale, 'catalog.messages.operations.group'),
    newMessage: translate(locale, 'catalog.messages.operations.newMessage'),
    newGroup: translate(locale, 'catalog.messages.operations.newGroup'),
    people: translate(locale, 'catalog.messages.operations.people'),
    pins: translate(locale, 'catalog.messages.operations.pins'),
    media: translate(locale, 'catalog.messages.operations.media'),
    links: translate(locale, 'catalog.messages.operations.links'),
    newMessages: translate(locale, 'catalog.messages.operations.newMessages'),
    emptyPersonal: translate(locale, 'catalog.messages.operations.emptyPersonal'),
    emptyPersonalDescription: translate(
      locale,
      'catalog.messages.operations.emptyPersonalDescription',
    ),
    emptyGroup: translate(locale, 'catalog.messages.operations.emptyGroup'),
    emptyGroupDescription: translate(locale, 'catalog.messages.operations.emptyGroupDescription'),
    addNewMessage: translate(locale, 'catalog.messages.operations.addNewMessage'),
    createGroup: translate(locale, 'catalog.messages.operations.createGroup'),
    muteTitle: translate(locale, 'catalog.messages.operations.muteTitle'),
    mute15: translate(locale, 'catalog.messages.operations.mute15'),
    mute60: translate(locale, 'catalog.messages.operations.mute60'),
    mute180: translate(locale, 'catalog.messages.operations.mute180'),
    mute480: translate(locale, 'catalog.messages.operations.mute480'),
    mute1440: translate(locale, 'catalog.messages.operations.mute1440'),
    mutePermanent: translate(locale, 'catalog.messages.operations.mutePermanent'),
    emoji: translate(locale, 'catalog.messages.operations.emoji'),
    emojiChoices: [
      translate(locale, 'catalog.messages.operations.emojiChoices.item1'),
      translate(locale, 'catalog.messages.operations.emojiChoices.item2'),
      translate(locale, 'catalog.messages.operations.emojiChoices.item3'),
      translate(locale, 'catalog.messages.operations.emojiChoices.item4'),
      translate(locale, 'catalog.messages.operations.emojiChoices.item5'),
      translate(locale, 'catalog.messages.operations.emojiChoices.item6'),
      translate(locale, 'catalog.messages.operations.emojiChoices.item7'),
      translate(locale, 'catalog.messages.operations.emojiChoices.item8'),
      translate(locale, 'catalog.messages.operations.emojiChoices.item9'),
      translate(locale, 'catalog.messages.operations.emojiChoices.item10'),
      translate(locale, 'catalog.messages.operations.emojiChoices.item11'),
      translate(locale, 'catalog.messages.operations.emojiChoices.item12'),
    ],
    emojiInsert: (emoji: string) =>
      translate(locale, 'catalog.messages.operations.emojiInsert') + emoji,
    cancelRecording: translate(locale, 'catalog.messages.operations.cancelRecording'),
    voicePlay: translate(locale, 'catalog.messages.operations.voicePlay'),
    voicePause: translate(locale, 'catalog.messages.operations.voicePause'),
    voiceProgress: translate(locale, 'catalog.messages.operations.voiceProgress'),
    allConversations: translate(locale, 'catalog.messages.operations.allConversations'),
    markRead: translate(locale, 'catalog.messages.operations.markRead'),
    markUnread: translate(locale, 'catalog.messages.operations.markUnread'),
    favorite: translate(locale, 'catalog.messages.operations.favorite'),
    unfavorite: translate(locale, 'catalog.messages.operations.unfavorite'),
    editMessage: translate(locale, 'catalog.messages.operations.editMessage'),
    cancelEdit: translate(locale, 'catalog.messages.operations.cancelEdit'),
    pinMessage: translate(locale, 'catalog.messages.operations.pinMessage'),
    unpinMessage: translate(locale, 'catalog.messages.operations.unpinMessage'),
    deleteMessage: translate(locale, 'catalog.messages.operations.deleteMessage'),
    deleteDescription: translate(locale, 'catalog.messages.operations.deleteDescription'),
    confirmDelete: translate(locale, 'catalog.messages.operations.confirmDelete'),
    saveImage: translate(locale, 'catalog.messages.operations.saveImage'),
    saveVideo: translate(locale, 'catalog.messages.operations.saveVideo'),
    saveFile: translate(locale, 'catalog.messages.operations.saveFile'),
    downloadStarted: translate(locale, 'catalog.messages.operations.downloadStarted'),
    latestMessages: translate(locale, 'catalog.messages.operations.latestMessages'),
    pinsMoreHint: translate(locale, 'catalog.messages.operations.pinsMoreHint'),
    searchConversation: translate(locale, 'catalog.messages.operations.searchConversation'),
    conversationLibrary: translate(locale, 'catalog.messages.operations.conversationLibrary'),
    inviteSelected: (count: number) =>
      translate(locale, 'catalog.messages.operations.inviteSelected') +
      count.toLocaleString(
        translate(locale, 'catalog.messages.operations.inviteSelectedVariant2'),
      ) +
      translate(locale, 'catalog.messages.operations.inviteSelectedVariant3'),
  };
  const v7Ui = {
    attendanceRegistration: translate(
      locale,
      'catalog.navigation.destinations.attendanceRegistration',
    ),
    oneAttendanceStatus: translate(locale, 'catalog.navigation.destinations.oneAttendanceStatus'),
    reportPeriod: translate(locale, 'catalog.navigation.destinations.reportPeriod'),
    allDates: translate(locale, 'catalog.navigation.destinations.allDates'),
    lastSevenDays: translate(locale, 'catalog.navigation.destinations.lastSevenDays'),
    lastThirtyDays: translate(locale, 'catalog.navigation.destinations.lastThirtyDays'),
    reportClass: translate(locale, 'catalog.navigation.destinations.reportClass'),
    allClasses: translate(locale, 'catalog.navigation.destinations.allClasses'),
    selectedClass: translate(locale, 'catalog.navigation.destinations.selectedClass'),
    sourceTypes: translate(locale, 'catalog.navigation.destinations.sourceTypes'),
    chooseSourceType: translate(locale, 'catalog.navigation.destinations.chooseSourceType'),
    sourceTypeHint: translate(locale, 'catalog.navigation.destinations.sourceTypeHint'),
    pdfSource: translate(locale, 'catalog.navigation.destinations.pdfSource'),
    pdfSourceHint: translate(locale, 'catalog.navigation.destinations.pdfSourceHint'),
    ownedText: translate(locale, 'catalog.navigation.destinations.ownedText'),
    ownedTextUnavailable: translate(locale, 'catalog.navigation.destinations.ownedTextUnavailable'),
    webSource: translate(locale, 'catalog.navigation.destinations.webSource'),
    connectorSource: translate(locale, 'catalog.navigation.destinations.connectorSource'),
    sourceConsentHint: translate(locale, 'catalog.navigation.destinations.sourceConsentHint'),
    blockAccount: translate(locale, 'catalog.navigation.destinations.blockAccount'),
    blockAccountHint: translate(locale, 'catalog.navigation.destinations.blockAccountHint'),
    sourceReady: translate(locale, 'catalog.navigation.destinations.sourceReady'),
    stopReceiving: translate(locale, 'catalog.navigation.destinations.stopReceiving'),
    locallyStopped: translate(locale, 'catalog.navigation.destinations.locallyStopped'),
    noticeUnavailable: translate(locale, 'catalog.navigation.destinations.noticeUnavailable'),
    learnerRecord: translate(locale, 'catalog.navigation.destinations.learnerRecord'),
    learnerRecordPrivacy: translate(locale, 'catalog.navigation.destinations.learnerRecordPrivacy'),
    attendanceSummary: translate(locale, 'catalog.navigation.destinations.attendanceSummary'),
    assignmentSummary: translate(locale, 'catalog.navigation.destinations.assignmentSummary'),
    examSummary: translate(locale, 'catalog.navigation.destinations.examSummary'),
    eligibleSessions: translate(locale, 'catalog.navigation.destinations.eligibleSessions'),
    present: translate(locale, 'catalog.navigation.destinations.present'),
    absent: translate(locale, 'catalog.navigation.destinations.absent'),
    late: translate(locale, 'catalog.navigation.destinations.late'),
    excused: translate(locale, 'catalog.navigation.destinations.excused'),
    notRecorded: translate(locale, 'catalog.navigation.destinations.notRecorded'),
    totalAssignments: translate(locale, 'catalog.navigation.destinations.totalAssignments'),
    submittedAssignments: translate(locale, 'catalog.navigation.destinations.submittedAssignments'),
    releasedAssignments: translate(locale, 'catalog.navigation.destinations.releasedAssignments'),
    totalExams: translate(locale, 'catalog.navigation.destinations.totalExams'),
    finalizedExams: translate(locale, 'catalog.navigation.destinations.finalizedExams'),
    releasedExams: translate(locale, 'catalog.navigation.destinations.releasedExams'),
    schoolNoticesTitle: translate(locale, 'catalog.navigation.destinations.schoolNoticesTitle'),
    publishNotice: translate(locale, 'catalog.navigation.destinations.publishNotice'),
    noOfficialChannel: translate(locale, 'catalog.navigation.destinations.noOfficialChannel'),
    channelAccessHint: translate(locale, 'catalog.navigation.destinations.channelAccessHint'),
    officialSchoolChannel: translate(
      locale,
      'catalog.navigation.destinations.officialSchoolChannel',
    ),
    noticeSource: translate(locale, 'catalog.navigation.destinations.noticeSource'),
    openChannel: translate(locale, 'catalog.navigation.destinations.openChannel'),
    searchNotices: translate(locale, 'catalog.navigation.destinations.searchNotices'),
    noticeAttachment: translate(locale, 'catalog.navigation.destinations.noticeAttachment'),
    attachments: translate(locale, 'catalog.navigation.destinations.attachments'),
    noticeDetails: translate(locale, 'catalog.navigation.destinations.noticeDetails'),
    noNoticeMatch: translate(locale, 'catalog.navigation.destinations.noNoticeMatch'),
    noNotices: translate(locale, 'catalog.navigation.destinations.noNotices'),
    latestNotices: translate(locale, 'catalog.navigation.destinations.latestNotices'),
    olderNotices: translate(locale, 'catalog.navigation.destinations.olderNotices'),
    noticeTitle: translate(locale, 'catalog.navigation.destinations.noticeTitle'),
    noticeBody: translate(locale, 'catalog.navigation.destinations.noticeBody'),
    noticePlainText: translate(locale, 'catalog.navigation.destinations.noticePlainText'),
    attachInChannel: translate(locale, 'catalog.navigation.destinations.attachInChannel'),
    noticeAlreadySent: translate(locale, 'catalog.navigation.destinations.noticeAlreadySent'),
    noticeUncertain: translate(locale, 'catalog.navigation.destinations.noticeUncertain'),
    retryNotice: translate(locale, 'catalog.navigation.destinations.retryNotice'),
    closeNoticeReceipt: translate(locale, 'catalog.navigation.destinations.closeNoticeReceipt'),
    noticeSent: translate(locale, 'catalog.navigation.destinations.noticeSent'),
    attendanceStatus: (name: string) =>
      translate(locale, 'catalog.navigation.destinations.attendanceStatus', { name: String(name) }),
    weeklySchedule: translate(locale, 'catalog.navigation.destinations.weeklySchedule'),
    scheduleView: translate(locale, 'catalog.navigation.destinations.scheduleView'),
    weekView: translate(locale, 'catalog.navigation.destinations.weekView'),
    dayView: translate(locale, 'catalog.navigation.destinations.dayView'),
    chooseDay: translate(locale, 'catalog.navigation.destinations.chooseDay'),
    quickAccess: translate(locale, 'catalog.navigation.destinations.quickAccess'),
    schoolSchedule: translate(locale, 'catalog.navigation.destinations.schoolSchedule'),
    schoolAttendance: translate(locale, 'catalog.navigation.destinations.schoolAttendance'),
    schoolAssignments: translate(locale, 'catalog.navigation.destinations.schoolAssignments'),
    schoolGrades: translate(locale, 'catalog.navigation.destinations.schoolGrades'),
    schoolExams: translate(locale, 'catalog.navigation.destinations.schoolExams'),
    schoolEvaluation: translate(locale, 'catalog.navigation.destinations.schoolEvaluation'),
    schoolReports: translate(locale, 'catalog.navigation.destinations.schoolReports'),
    schoolNotices: translate(locale, 'catalog.navigation.destinations.schoolNotices'),
    schoolClasses: translate(locale, 'catalog.navigation.destinations.schoolClasses'),
    schoolPeople: translate(locale, 'catalog.navigation.destinations.schoolPeople'),
    citationTitle: translate(locale, 'catalog.navigation.destinations.citationTitle'),
    citationChanged: translate(locale, 'catalog.navigation.destinations.citationChanged'),
    noQuotePreview: translate(locale, 'catalog.navigation.destinations.noQuotePreview'),
    citationPrivacy: translate(locale, 'catalog.navigation.destinations.citationPrivacy'),
    assistantWelcome: translate(locale, 'catalog.navigation.destinations.assistantWelcome'),
    conversationSources: translate(locale, 'catalog.navigation.destinations.conversationSources'),
    searchSources: translate(locale, 'catalog.navigation.destinations.searchSources'),
    readySourcesOnly: translate(locale, 'catalog.navigation.destinations.readySourcesOnly'),
    chooseSources: translate(locale, 'catalog.navigation.destinations.chooseSources'),
    openSource: translate(locale, 'catalog.navigation.destinations.openSource'),
    learningTools: translate(locale, 'catalog.navigation.destinations.learningTools'),
    learningToolsHint: translate(locale, 'catalog.navigation.destinations.learningToolsHint'),
    sourceQuestion: translate(locale, 'catalog.navigation.destinations.sourceQuestion'),
    generalQuestion: translate(locale, 'catalog.navigation.destinations.generalQuestion'),
    sourceCount: (count: number) =>
      translate(locale, 'catalog.navigation.destinations.sourceCount', {
        value0: String(count.toLocaleString('fa-IR')),
      }),
    changeSources: translate(locale, 'catalog.navigation.destinations.changeSources'),
    assistantSections: translate(locale, 'catalog.navigation.destinations.assistantSections'),
    sources: translate(locale, 'catalog.navigation.destinations.sources'),
    chat: translate(locale, 'catalog.navigation.destinations.chat'),
    outputs: translate(locale, 'catalog.navigation.destinations.outputs'),
    proposalOff: translate(locale, 'catalog.navigation.destinations.proposalOff'),
  };
  const messagingWorkflow = {
    clearMessages: translate(locale, 'catalog.messages.workflow.clearMessages'),
    clearHint: translate(locale, 'catalog.messages.workflow.clearHint'),
    deleteChat: translate(locale, 'catalog.messages.workflow.deleteChat'),
    deleteHint: translate(locale, 'catalog.messages.workflow.deleteHint'),
    deleteConfirm: translate(locale, 'catalog.messages.workflow.deleteConfirm'),
    clearDone: translate(locale, 'catalog.messages.workflow.clearDone'),
    archivePending: translate(locale, 'catalog.messages.workflow.archivePending'),
    sendOptions: translate(locale, 'catalog.messages.workflow.sendOptions'),
    lastSeen: translate(locale, 'catalog.messages.workflow.lastSeen'),
    offline: translate(locale, 'catalog.messages.workflow.offline'),
  };
  const v10Ui = {
    fixedTextScale: translate(locale, 'catalog.account.overview.fixedTextScale'),
    extraIdentity: translate(locale, 'catalog.account.overview.extraIdentity'),
    extraTitle: translate(locale, 'catalog.account.overview.extraTitle'),
    extraDescription: translate(locale, 'catalog.account.overview.extraDescription'),
  };
  const v102Ui = {
    chooseConversation: translate(locale, 'catalog.assistant.workspace.chooseConversation'),
    emptyFolder: translate(locale, 'catalog.assistant.workspace.emptyFolder'),
    history: translate(locale, 'catalog.assistant.workspace.history'),
    historySearch: translate(locale, 'catalog.assistant.workspace.historySearch'),
    historyUnavailable: translate(locale, 'catalog.assistant.workspace.historyUnavailable'),
    historyUnavailableHint: translate(locale, 'catalog.assistant.workspace.historyUnavailableHint'),
    currentHistoryUnavailable: translate(
      locale,
      'catalog.assistant.workspace.currentHistoryUnavailable',
    ),
    currentConversation: translate(locale, 'catalog.assistant.workspace.currentConversation'),
    newConversation: translate(locale, 'catalog.assistant.workspace.newConversation'),
    startTitle: translate(locale, 'catalog.assistant.workspace.startTitle'),
    homeTitle: translate(locale, 'catalog.assistant.workspace.homeTitle'),
    assistantIdentity: translate(locale, 'catalog.assistant.workspace.assistantIdentity'),
    homePlaceholder: translate(locale, 'catalog.assistant.workspace.homePlaceholder'),
    questionPlaceholder: translate(locale, 'catalog.assistant.workspace.questionPlaceholder'),
    personalContextSubtitle: translate(
      locale,
      'catalog.assistant.workspace.personalContextSubtitle',
    ),
    studySubtitle: (count: number) =>
      translate(locale, 'catalog.assistant.workspace.studySubtitle', {
        value0: String(count.toLocaleString('fa-IR')),
      }),
    you: translate(locale, 'catalog.assistant.workspace.you'),
    responseReceivedAt: translate(locale, 'catalog.assistant.workspace.responseReceivedAt'),
    startHint: translate(locale, 'catalog.assistant.workspace.startHint'),
    optionalFile: translate(locale, 'catalog.assistant.workspace.optionalFile'),
    generalTitle: translate(locale, 'catalog.assistant.workspace.generalTitle'),
    generalSubtitle: translate(locale, 'catalog.assistant.workspace.generalSubtitle'),
    generalEmpty: translate(locale, 'catalog.assistant.workspace.generalEmpty'),
    noFileNeeded: translate(locale, 'catalog.assistant.workspace.noFileNeeded'),
    freeConversation: translate(locale, 'catalog.assistant.workspace.freeConversation'),
    askSources: translate(locale, 'catalog.assistant.workspace.askSources'),
    studySpaces: translate(locale, 'catalog.assistant.workspace.studySpaces'),
    studyTools: translate(locale, 'catalog.assistant.workspace.studyTools'),
    selectedSources: translate(locale, 'catalog.assistant.workspace.selectedSources'),
    copyAnswer: translate(locale, 'catalog.assistant.workspace.copyAnswer'),
    answerCopied: translate(locale, 'catalog.assistant.workspace.answerCopied'),
    answerCopyFailed: translate(locale, 'catalog.assistant.workspace.answerCopyFailed'),
    assistantAnswer: translate(locale, 'catalog.assistant.workspace.assistantAnswer'),
    sourceAnswer: translate(locale, 'catalog.assistant.workspace.sourceAnswer'),
    saveAnswer: translate(locale, 'catalog.assistant.workspace.saveAnswer'),
    positiveFeedback: translate(locale, 'catalog.assistant.workspace.positiveFeedback'),
    reportAnswer: translate(locale, 'catalog.assistant.workspace.reportAnswer'),
    actionUnavailable: translate(locale, 'catalog.assistant.workspace.actionUnavailable'),
  };
  const assistantPreparedPrompts = [
    {
      id: 'summarize',
      title: translate(locale, 'catalog.assistant.preparedPrompts.item1.title'),
      description: translate(locale, 'catalog.assistant.preparedPrompts.item1.description'),
      text: translate(locale, 'catalog.assistant.preparedPrompts.item1.text'),
    },
    {
      id: 'explain',
      title: translate(locale, 'catalog.assistant.preparedPrompts.item2.title'),
      description: translate(locale, 'catalog.assistant.preparedPrompts.item2.description'),
      text: translate(locale, 'catalog.assistant.preparedPrompts.item2.text'),
    },
    {
      id: 'key-points',
      title: translate(locale, 'catalog.assistant.preparedPrompts.item3.title'),
      description: translate(locale, 'catalog.assistant.preparedPrompts.item3.description'),
      text: translate(locale, 'catalog.assistant.preparedPrompts.item3.text'),
    },
    {
      id: 'compare',
      title: translate(locale, 'catalog.assistant.preparedPrompts.item4.title'),
      description: translate(locale, 'catalog.assistant.preparedPrompts.item4.description'),
      text: translate(locale, 'catalog.assistant.preparedPrompts.item4.text'),
    },
    {
      id: 'practice',
      title: translate(locale, 'catalog.assistant.preparedPrompts.item5.title'),
      description: translate(locale, 'catalog.assistant.preparedPrompts.item5.description'),
      text: translate(locale, 'catalog.assistant.preparedPrompts.item5.text'),
    },
    {
      id: 'study-plan',
      title: translate(locale, 'catalog.assistant.preparedPrompts.item6.title'),
      description: translate(locale, 'catalog.assistant.preparedPrompts.item6.description'),
      text: translate(locale, 'catalog.assistant.preparedPrompts.item6.text'),
    },
  ] as const;
  const v103Ui = {
    sourceLabel: (title: string, fileName?: string | null) =>
      [title, fileName]
        .filter(Boolean)
        .join(translate(locale, 'catalog.assistant.conversation.sourceLabel')),
    answerReady: (count: number) =>
      translate(locale, 'catalog.assistant.conversation.answerReady', {
        value0: String(count.toLocaleString('fa-IR')),
      }),
    title: translate(locale, 'catalog.assistant.conversation.title'),
    context: translate(locale, 'catalog.assistant.conversation.context'),
    openContext: translate(locale, 'catalog.assistant.conversation.openContext'),
    collapseContext: translate(locale, 'catalog.assistant.conversation.collapseContext'),
    expandContext: translate(locale, 'catalog.assistant.conversation.expandContext'),
    closeContext: translate(locale, 'catalog.assistant.conversation.closeContext'),
    prompts: translate(locale, 'catalog.assistant.conversation.prompts'),
    promptsHint: translate(locale, 'catalog.assistant.conversation.promptsHint'),
    backToChat: translate(locale, 'catalog.assistant.conversation.backToChat'),
    placeholder: translate(locale, 'catalog.assistant.conversation.placeholder'),
    sourceHint: translate(locale, 'catalog.assistant.conversation.sourceHint'),
    optionalSources: translate(locale, 'catalog.assistant.conversation.optionalSources'),
    noSourcesNeeded: translate(locale, 'catalog.assistant.conversation.noSourcesNeeded'),
    newConversation: translate(locale, 'catalog.assistant.conversation.newConversation'),
    newConfirm: translate(locale, 'catalog.assistant.conversation.newConfirm'),
    newConfirmHint: translate(locale, 'catalog.assistant.conversation.newConfirmHint'),
    replaceDraft: translate(locale, 'catalog.assistant.conversation.replaceDraft'),
    replaceDraftHint: translate(locale, 'catalog.assistant.conversation.replaceDraftHint'),
    keepDraft: translate(locale, 'catalog.assistant.conversation.keepDraft'),
    sourceRemoved: translate(locale, 'catalog.assistant.conversation.sourceRemoved'),
    sourceLoading: translate(locale, 'catalog.assistant.conversation.sourceLoading'),
    sourcesEmpty: translate(locale, 'catalog.assistant.conversation.sourcesEmpty'),
    sourceUnavailable: translate(locale, 'catalog.assistant.conversation.sourceUnavailable'),
    sourceFailed: translate(locale, 'catalog.assistant.conversation.sourceFailed'),
    sourceReady: translate(locale, 'catalog.assistant.conversation.sourceReady'),
    sourcePending: translate(locale, 'catalog.assistant.conversation.sourcePending'),
    moreSources: translate(locale, 'catalog.assistant.conversation.moreSources'),
    browseSources: translate(locale, 'catalog.assistant.conversation.browseSources'),
    addSource: translate(locale, 'catalog.assistant.conversation.addSource'),
    addSourceHint: translate(locale, 'catalog.assistant.conversation.addSourceHint'),
    pdf: translate(locale, 'catalog.assistant.conversation.pdf'),
    pdfHint: translate(locale, 'catalog.assistant.conversation.pdfHint'),
    text: translate(locale, 'catalog.assistant.conversation.text'),
    textHint: translate(locale, 'catalog.assistant.conversation.textHint'),
    textContent: translate(locale, 'catalog.assistant.conversation.textContent'),
    file: translate(locale, 'catalog.assistant.conversation.file'),
    image: translate(locale, 'catalog.assistant.conversation.image'),
    addedSource: translate(locale, 'catalog.assistant.conversation.addedSource'),
    leaveUpload: translate(locale, 'catalog.assistant.conversation.leaveUpload'),
    leaveUploadHint: translate(locale, 'catalog.assistant.conversation.leaveUploadHint'),
    requestBusy: translate(locale, 'catalog.assistant.conversation.requestBusy'),
    previousRequest: translate(locale, 'catalog.assistant.conversation.previousRequest'),
    deepLinkUnavailable: translate(locale, 'catalog.assistant.conversation.deepLinkUnavailable'),
    legacyTools: translate(locale, 'catalog.assistant.conversation.legacyTools'),
  };
  const v104Ui = {
    collapseMain: translate(locale, 'catalog.navigation.panels.collapseMain'),
    expandMain: translate(locale, 'catalog.navigation.panels.expandMain'),
    collapseMessages: translate(locale, 'catalog.navigation.panels.collapseMessages'),
    expandMessages: translate(locale, 'catalog.navigation.panels.expandMessages'),
  };
  const adaptiveUi = {
    alreadyProcessed: translate(locale, 'catalog.controls.adaptive.alreadyProcessed'),
    receiving: translate(locale, 'catalog.controls.adaptive.receiving'),
    interrupted: translate(locale, 'catalog.controls.adaptive.interrupted'),
    generalFallback: translate(locale, 'catalog.controls.adaptive.generalFallback'),
    historyEmpty: translate(locale, 'catalog.controls.adaptive.historyEmpty'),
    historyDevice: translate(locale, 'catalog.controls.adaptive.historyDevice'),
    historyLoading: translate(locale, 'catalog.controls.adaptive.historyLoading'),
    historyFailed: translate(locale, 'catalog.controls.adaptive.historyFailed'),
    conversation: translate(locale, 'catalog.controls.adaptive.conversation'),
    historyOpen: translate(locale, 'catalog.controls.adaptive.historyOpen'),
    recoverHistory: translate(locale, 'catalog.controls.adaptive.recoverHistory'),
    questionTooLong: translate(locale, 'catalog.controls.adaptive.questionTooLong'),
  };
  const messagingMediaReview = {
    pending: translate(locale, 'catalog.messages.mediaReview.pending'),
    rejected: translate(locale, 'catalog.messages.mediaReview.rejected'),
    notRequested: translate(locale, 'catalog.messages.mediaReview.notRequested'),
    approved: translate(locale, 'catalog.messages.mediaReview.approved'),
    unavailable: translate(locale, 'catalog.messages.mediaReview.unavailable'),
    check: translate(locale, 'catalog.messages.mediaReview.check'),
    resend: translate(locale, 'catalog.messages.mediaReview.resend'),
    openAccess: translate(locale, 'catalog.messages.mediaReview.openAccess'),
  };
  const offline_pageTitle = translate(locale, 'catalog.public.offlinePageTitle');
  const offline_heading = translate(locale, 'catalog.public.offlineHeading');
  const offline_description = translate(locale, 'catalog.public.offlineDescription');
  const offline_retry = translate(locale, 'catalog.public.offlineRetry');
  const notification_title = translate(locale, 'catalog.public.notificationTitle');
  const notification_description = translate(locale, 'catalog.public.notificationDescription');
  return {
    apiErrorCopy,
    schoolDashboard,
    v6Ui,
    dateInputDateTime,
    dateInputPickerHint,
    fileTypeList,
    v5SchoolForms,
    v5Assignments,
    v5Exams,
    v5ExamQuestion,
    v5Attendance,
    v5Sessions,
    v4_more,
    liveFigmaAccount,
    liveFigmaConversation,
    v4Text,
    text_d16d0813e64f,
    text_698302cf1af6,
    text_9d597bedb5fd,
    text_be9b8b4f2b98,
    text_3ddc4fb260f2,
    text_9f26748fd7d4,
    text_5d42da0bfff2,
    brand_name,
    text_b2e9c858df63,
    text_e45237af4393,
    navigation_education,
    navigation_messages,
    text_34878975f201,
    text_cdbeb6525b01,
    text_afe183ddd169,
    text_3e23e3fb6347,
    text_df535a7ee41d,
    text_fa7af603d430,
    text_fc2867f048ea,
    text_6c3f309202ba,
    text_e295c9d4fa1a,
    text_3e76fdc3cf0b,
    text_8b30165d42c3,
    text_46b599145ed6,
    text_69c1e5b1fe20,
    text_5903c1c121cb,
    text_74190f4bb095,
    text_68d7eb08efbc,
    text_3fe7ba4a2131,
    text_e85db0fb2a48,
    text_48ba2fffd7f8,
    text_6cfe19c556aa,
    text_7a56ac65be94,
    text_40284b78e717,
    text_921c15ca4d6d,
    text_5d5d32eb4327,
    text_85a79064a177,
    text_caac18ea6580,
    text_68bfe264e2cf,
    text_bbd429973d6e,
    text_9f2a436a61f3,
    text_57400196e6de,
    text_5f681ac52334,
    text_76e5a8315199,
    auth_phoneLabel,
    text_173fec6019a6,
    text_ecaf3518c67b,
    text_f7c6ee7ceb27,
    text_fde889f86d84,
    text_628d512903fe,
    text_8a52f7bc3f5c,
    text_b55501074dc5,
    text_aaf7c2e138a5,
    text_a3fa2a3ffcb9,
    text_3f42a06dca7e,
    text_70786012eed4,
    text_ac2d64a54b28,
    text_313cbecb4dd3,
    text_aa2e6cea4edd,
    text_9675d1e1f4e2,
    text_e3211dce980c,
    text_401b4bf7fd95,
    text_6f32eaf56515,
    text_0d20732d1cce,
    text_76abcc3c38cf,
    text_11029c92c84b,
    text_6fab8bd45895,
    text_9f129764c164,
    text_46ad15777dc0,
    text_fa95e25fd538,
    text_74d72b104059,
    text_9699c34220a4,
    text_7aa4140b0d61,
    text_1097f8d4306d,
    text_2d85945743f6,
    text_d220baef32d8,
    text_91dd003a74aa,
    text_d16616ab5bf1,
    text_757df1f837e6,
    text_1ca6ac3cbcd2,
    text_8c44f9f4897d,
    text_90bcbe61d1bd,
    text_b4d89ec3251c,
    text_dc60f0f99394,
    text_825e019cb09c,
    text_fa629a79068a,
    text_ee748e945c4c,
    text_6d2ae6f38c3f,
    text_47eab78b8d28,
    text_701d5d7a86f9,
    text_4e67bd8e3482,
    text_996db6061aa9,
    text_479574e266a4,
    text_c7009e8ab420,
    text_bc6ca677cef7,
    text_79c60749cb2d,
    text_816e807fc9be,
    text_2d59208c2547,
    text_34b74ade8ade,
    text_a594ddb6bc9c,
    text_e4f1cf0d1e04,
    text_410c47c7f8b7,
    text_5b81f53beda1,
    text_66b7ccc12b86,
    text_7d22293a046b,
    text_c6bbfd166b33,
    text_9defd77e1a5d,
    text_65f21708171c,
    text_8fc194cdb8aa,
    text_7e138dc09ad6,
    text_8bcc64d644fd,
    text_337a6e199e8e,
    text_a7e7988e2ad3,
    text_8de717715873,
    text_95769beb657d,
    text_74a167bdd61a,
    text_424a8f82124a,
    text_f71cd91dad22,
    text_c4e27a602e9c,
    text_8957887c2b2f,
    text_546832e64b74,
    text_bb8b8f5b8bfc,
    text_774668d4acc7,
    text_2db356b462dd,
    text_f07a81a06253,
    text_97c4b62c6c33,
    text_330525bbfa1f,
    text_2000c11f322c,
    text_fbd179d162db,
    text_dcc74caa0918,
    navigation_extracurricular,
    navigation_assistant,
    navigation_profile,
    text_53e6fda46753,
    common_back,
    loginPresentation,
    deviceContacts,
    assignmentUi,
    liveFigmaMessaging,
    text_8ec609305663,
    auth_codeLabel,
    auth_verify,
    auth_requestCode,
    text_cbe0e1ea7c4c,
    text_324357b2beef,
    text_b55a7e83c439,
    text_a55bf6a5c36c,
    text_faa9d5e66033,
    text_d034f3bcfe7f,
    text_8b4cb595cd35,
    text_2224cd680a48,
    text_b90ffe172b6d,
    text_57716070bbf6,
    text_90b8655d7cce,
    text_15270886eadd,
    text_740e6f513649,
    text_512b7d535f79,
    text_74c3aeacf724,
    text_80c38e90f3ff,
    text_4a9ad5d23452,
    text_00d537cc94bc,
    text_e33b10d290c6,
    text_35c84a68f506,
    text_d047c7316e02,
    text_763a7141dfea,
    text_8a15f3eba711,
    text_d77e2ea74d81,
    text_7c552fd97407,
    text_d8fc6a9ac464,
    text_f025323df559,
    text_ae57af37bd8e,
    text_80516c4adbbe,
    text_9c0bec309b99,
    text_7c8abbb43e1e,
    text_2d5123fde88c,
    text_7701570756c1,
    text_3a6f00dc84e1,
    text_56bfaedd15bf,
    text_b7a54e700d6f,
    text_e5e36e24f2b7,
    text_c3e146dab247,
    text_22e1884c93fc,
    text_2226ed46e579,
    text_a0d568059d0c,
    text_d896a143e687,
    text_ac06972caa41,
    text_b178997648da,
    text_d2bf2d21c42a,
    text_952c0b87e7ca,
    text_10e8b9595ec0,
    text_99f45229feff,
    text_ba1f3f7a99ea,
    text_f0e31d24a6c1,
    text_59b3401e2289,
    text_4f914334ef4d,
    text_6edbc574bccb,
    text_89b07c876ce1,
    text_3f860a9bf2f2,
    text_f7469ed3b23b,
    text_2aa5723f1ea1,
    text_f717d6b7605b,
    text_a63386a0bf02,
    text_7168b7bf2f42,
    text_3b15ef5a6e60,
    text_4172b29c8925,
    text_1d488a965baa,
    text_89e9053371c8,
    text_a624a1e41ffd,
    text_f70724393adb,
    text_9d936eeca4e2,
    text_09e7817faae8,
    text_7339f30732c3,
    text_63c6b878af2c,
    text_5bc9b434eaf1,
    text_06899237ef70,
    text_24a352fc659b,
    text_68f93808bd2c,
    text_9a43cbcedd12,
    text_84999279bbdd,
    text_4b48621f7c39,
    text_5e6ee5eaa1fe,
    text_257b66a50f43,
    text_2ae205425d42,
    text_ab67aa4d93be,
    text_6ff6f7651ca5,
    text_7341b0ece9cc,
    text_d86b9666ec8d,
    text_f596b5c9d314,
    text_7ed97f2495a5,
    text_7168a3799fbf,
    text_c71eb9b208c8,
    text_a92c3461295f,
    text_82752778baed,
    text_8731cd667f6e,
    text_86a2d2d4def4,
    text_9abd6e4940e3,
    text_2f1247d5894e,
    text_e2229ea0cb31,
    text_5de725f5f494,
    text_dc39ddb24c12,
    text_16d1d8fb88d8,
    text_13877f13269f,
    text_d9772fd00176,
    text_c47e8cf0803f,
    text_588da4105320,
    text_a1dbc531a2cd,
    text_06e54bf7afe6,
    text_3225fab3cd96,
    text_a5ebe3e6fe5e,
    text_d2160f8eb18d,
    text_bae7e088f1e1,
    text_2b1bf830baea,
    text_9ae95d6b5b73,
    text_194fed9c2345,
    text_6ff723ebc69c,
    text_cdc6409eb6a5,
    text_2a70b317c5f5,
    text_0c2133fae476,
    text_4097df6f7123,
    text_bca8396dc77f,
    text_b15663c9902c,
    text_353836470669,
    text_ed47f8b6e65c,
    text_2b18443f7114,
    text_5adab0015a6e,
    text_f22a3f010537,
    text_efb1be1f18cb,
    text_f0452fb92a5a,
    text_f53c7f5829aa,
    text_734d018ac4a2,
    text_24bd7a24b162,
    text_b9bdf50e5da3,
    text_206d5b48e297,
    text_69450aad3cb7,
    text_2b89c5e7c77c,
    text_dbc69e9ad1f5,
    text_e8d6542230fa,
    text_2c7adbf2d789,
    text_fb55e9f21f27,
    text_51f78cd291fd,
    text_2b26e703adf2,
    text_8ea5a5c720cd,
    text_5cff509ed1c9,
    text_ea1fc651da61,
    text_15f8a8202db0,
    text_9097c960cf50,
    text_25384e522776,
    text_382037f6b1a3,
    text_c69ebbd6ae2f,
    text_759044ca1d2d,
    text_5fde423d6a3f,
    text_1b9ffc2a9963,
    text_dc1e77f52af9,
    text_c3641f8544d7,
    text_c068733f39cf,
    text_2c54ecc60e86,
    text_2a93eb7f06ce,
    text_8e4123c40ba0,
    text_514b1fbad09d,
    text_8d1b81ec1aa1,
    text_9620a4294e2d,
    text_17f6af62f546,
    text_dae5c09caaa2,
    text_99c891fdab48,
    text_8cfe257aece4,
    text_a7009e9019ab,
    text_2714496eef16,
    text_a0b6f49670b9,
    text_aa46bc41d37e,
    text_dae770ce3334,
    text_796ebc9a8741,
    text_c4749ec2c895,
    text_b5ef00b1806f,
    text_b7d4e6239152,
    text_d5499ef00124,
    text_b41fe8563d7d,
    text_539f52498828,
    text_24417444e3d1,
    text_1e0263ee04dd,
    text_3a3510c0ba99,
    text_563cba00d087,
    text_ad01ea1c94b6,
    text_fadd8b25529b,
    text_db8eb8579dae,
    text_16be3d3db4fc,
    text_102f79b3f87c,
    navigation_settings,
    text_9f3597ff2f66,
    text_8f421b73047d,
    text_a5fc55f1f6ee,
    text_12512b4e3543,
    text_7f018872aab1,
    text_cc139334bedd,
    text_52d7d84bf065,
    text_4d3401e58f25,
    text_1b68cebe6d65,
    text_b9eed0dd74cd,
    text_526e310df41f,
    text_e205d3a7a33e,
    text_88712bbe9ebc,
    text_c693180e811e,
    text_747182bc8309,
    text_a5f9af4e336a,
    text_0b9e68551045,
    text_c72d0ff183f6,
    text_01793b42b2ba,
    text_9299c9dc14c6,
    text_c71a9ac02f77,
    text_25e26909e1ab,
    text_2b09c8612d26,
    text_76c4dcda8d25,
    text_93241310d77c,
    text_4e95f3ce6edd,
    text_7d6bf52fbd3e,
    text_30b5f221253e,
    text_10c263e49b58,
    text_6e0960982174,
    text_659615a7e539,
    text_b2c00b4bfc07,
    text_53c8f001930c,
    text_7ac728600e49,
    text_ab5201540315,
    text_7d03f42270a4,
    text_6347d5e56150,
    text_fe9630da3708,
    text_568c1cd99f89,
    text_2c34dd61a34f,
    text_88e65319d694,
    text_12ca1a58c6ca,
    text_8b5bf435319d,
    text_745ae2a160df,
    text_85a801ba9df1,
    text_972d6b378a7b,
    text_8a1583a102ac,
    text_d099cfd756e0,
    text_648cc23ae875,
    text_12e9b2eceeab,
    text_8d780fc7d678,
    text_6d85705a8779,
    text_cb504fe8648a,
    text_6d2331f083cb,
    text_364d7031b847,
    text_b0faa1b686ee,
    text_0f50f4779d8f,
    text_5a085de59e41,
    text_077b680f5a66,
    text_360204aefeab,
    text_6b8cef37f4f4,
    text_b2764e825c30,
    text_863dece374bf,
    text_5c846bae22ae,
    text_7961f47c1630,
    text_dc67b660687e,
    text_38ec5214a232,
    text_4ccd6c829701,
    text_a84fa232d06f,
    text_b85242f37ccd,
    text_143aeaee6b15,
    text_a7480130fc2b,
    text_5113d0e0e0e8,
    text_56ec52fa6f01,
    text_13f81bac7421,
    text_51cb4266ea57,
    text_4712ca2231df,
    text_b2f86f358502,
    text_72726ca1cd49,
    text_578786ff448b,
    text_6a022c87a2bf,
    text_c8d071ed9a9d,
    text_25d5b2def6af,
    text_7298890ac877,
    text_d27b9667efd9,
    text_14411b1e6c7b,
    text_4ca85a23d967,
    text_f8b315b8d51e,
    text_95aa33dd2c6c,
    text_ea3d101400ed,
    text_9a8e4bfdd18e,
    text_105c4ade8a0f,
    text_03049af97fa6,
    text_dc81ca4bc376,
    text_b769871263a6,
    text_d1260a2bc5bc,
    text_bb4316d764c2,
    text_53bf8bd91a86,
    text_1ec80fd5a1e8,
    text_c46b279861d2,
    text_bdf647a61e01,
    text_fbe57107fa7a,
    text_13071319d8cf,
    text_707149982ab3,
    text_984e98b25e78,
    text_917b9bf81a8b,
    text_41c9d368bbac,
    text_ee786ae11865,
    text_0ac3a64e7697,
    text_690c0f7da867,
    text_a6340bbd29bf,
    text_1ca12aac9cb5,
    text_a50a7cb6d955,
    text_9b48d3d38fcb,
    text_9a9aac0aea02,
    text_8b2fcc6817d9,
    text_5be55bdb4435,
    text_51dd685556b8,
    text_afacfaf1253c,
    text_ab3c684df5df,
    text_841155a2a14a,
    text_1c83101a8251,
    text_c013d6520838,
    text_d2e8c7886801,
    text_5749a86140fa,
    text_18e4bfbdd46c,
    text_5d9847e7a6c5,
    text_5ab557da3fac,
    text_e7ac0786668e,
    text_f08f6d214f82,
    text_dc08253feac0,
    text_259d82026478,
    text_07379c3f080e,
    text_f00bc0f210dc,
    text_f43b73d65e75,
    text_3bd2ff842bd4,
    text_e0318aee0f47,
    text_0e1567f71aa6,
    text_e282736ca3cc,
    text_398ac1b17cdd,
    text_20acc600bc80,
    text_d30d3aa840fa,
    text_99f51b9ca3db,
    text_079e2f4cd4d2,
    text_4339e868ff4c,
    text_d6aa12d559e9,
    text_b462d2f2ea47,
    text_78c43fe4c4d4,
    text_671a1dcda1c2,
    text_903259a26e2b,
    text_185fb1725ae8,
    text_93792447ba47,
    text_ca7549e86e0e,
    text_6f96c570c24b,
    text_9c8e4fa37d9f,
    text_67f771b12e76,
    text_33698387f1a0,
    text_ed1379baea73,
    text_db54be8c6231,
    text_52fb3fc1116c,
    text_c82f98b3969b,
    text_fbb4e2588109,
    text_d5019c056b53,
    text_83a9db1ceb63,
    text_3b907474a390,
    text_069812fe4aca,
    text_664cd187c8b4,
    text_075b83ebe614,
    text_a0cb26a781b7,
    text_5317ef2d15be,
    text_01ecef85ebd9,
    text_7f81e6534834,
    text_4d36dcae4aa5,
    text_8828599b0d27,
    text_db1beec49bc6,
    text_3f33c72118c4,
    text_e1fd59fc4069,
    text_003b1c0a04e4,
    text_8009dd2a1225,
    text_28d94a2716a9,
    text_a381bb5c90e2,
    text_5db8879fe0d3,
    text_6b7a414cc01b,
    text_8ea79cd585d1,
    text_2abca77097a6,
    text_e81c80fd6d5f,
    text_cc522e594117,
    text_c356dfccba3c,
    text_5e52f10bb784,
    text_320b8978731f,
    text_0d27a1d50d56,
    text_769f4b226ba8,
    text_7eb3656e5a7f,
    text_359af05980d7,
    text_69e404d12a5d,
    text_e22edc26122a,
    text_0f4cdfe13480,
    text_b1e513632610,
    text_f0e20f906599,
    text_1be42c39e984,
    text_2f53ed20dec0,
    text_ab3d1db5c4aa,
    text_db45e600c458,
    text_692d5f61506b,
    text_b3fb229e6d10,
    text_a143258455bb,
    text_cb06ae591439,
    text_acbe68adf3ef,
    text_aae95f355460,
    text_186123082d3d,
    text_197e7ea6aea8,
    text_1ac1bbc54827,
    text_a6c3837b1064,
    text_d14da946f17b,
    text_fc5b13da691b,
    text_eb33997cc70e,
    text_9d2a510784b3,
    text_8c33d1a8641b,
    text_464460abd037,
    text_6b845561eedd,
    text_a849795e6bcd,
    text_12513980880d,
    text_21cd4c9cfde3,
    text_4f65338b34d1,
    text_0429192e427e,
    text_41b6f21037c8,
    text_c9d95977a264,
    text_a489ae36a167,
    text_89f52370cb8d,
    text_417503843545,
    text_facb92f52d74,
    text_fbc1848b434f,
    text_01eac8227680,
    text_00cd0fea581c,
    text_4cab0b40565e,
    text_9974dd3a9f4a,
    text_15e11a432ae3,
    text_02cc50e960a7,
    text_4314e718c6d3,
    text_43428a0f7e51,
    text_066f81d641f6,
    text_c16dbde9ad0a,
    text_69791a3b81bf,
    text_e14b064baee8,
    text_6f5fc5cfc9f9,
    text_eaca3b73fa59,
    text_9c09cbe3bb04,
    text_a72404308ae9,
    text_fe8b0330df51,
    text_e735f9d9a2a5,
    text_2096f4c8f035,
    text_85983403b43f,
    text_46b99be686ec,
    text_876c53967879,
    text_d7a06d9eaca7,
    text_6e159b54bc47,
    text_5f11ce92fa61,
    text_5aea7c460498,
    text_1e229eb338a6,
    text_3ebc8cefd354,
    text_9280b653c7c3,
    text_e1f0ba14c9c6,
    text_837fdf021d1d,
    text_b83773f3ef15,
    text_b30be26c1372,
    text_cd7b36e86428,
    text_2b243f115b4a,
    text_d73b0f4df8b9,
    text_1c7ed14dc0af,
    text_984f13cff775,
    text_479a5da6e735,
    text_5ed5cb08fd4e,
    text_8f3a096dfb87,
    text_e6db423fe932,
    text_88d42df1139e,
    text_c082b661ba2e,
    text_4976b074ef45,
    text_82cc69363213,
    text_e96d22a3d2dc,
    text_bfddea31e17d,
    text_c0d8a570e7ce,
    text_743f63e1ea92,
    text_c83a7d86b4fd,
    text_4f7060b4db38,
    text_f169ae784dd7,
    text_712d44364071,
    text_78ddf2493e4e,
    text_97a497a7284d,
    text_02a2175c0160,
    text_e75b2f3a2657,
    text_fcc5b6fed863,
    text_ab182e469ee4,
    text_09d292dded16,
    text_197ebc70e3d9,
    text_028b3c5809be,
    text_b3e662eb0f81,
    text_332d2faea0e2,
    text_7d24bb2778c3,
    text_bf3af9311de4,
    text_feab3764e510,
    text_b5159abdeeb1,
    text_3fb47eb71ac7,
    text_6f9bc91900c3,
    text_c8acf4fa9c84,
    text_eb844d50a629,
    text_8253c0eeba70,
    text_a300d2d3e7cd,
    text_c52d80c47859,
    text_1e8ff49623b1,
    text_a4770d022c38,
    text_41f38689a3ef,
    text_7d870c3eb207,
    text_3b6b5e0a1c78,
    text_ce167312e237,
    text_c130dae89f48,
    text_ebe0eef2c257,
    text_c420e4b83a1f,
    text_171874b82f6c,
    text_5fd06a3c4c14,
    text_80457c1dd4a2,
    text_27fa67add2f7,
    text_7a962146b807,
    text_7ea74f37862c,
    text_3a9949fcd7d5,
    text_3393e0c3cb74,
    text_a636c65f53a1,
    text_49475717c2c3,
    text_9972b94c18ef,
    text_a62bc2f40f0c,
    text_0dfe1563bdb0,
    text_aea007437dcd,
    text_ff36750eb49e,
    text_77fdd18e61ea,
    text_d081756dcca9,
    text_13d5a41bae50,
    text_f69bd374c9b5,
    text_b0806e32d30f,
    text_1d615f338733,
    text_e00522c63330,
    text_8fa2b3ccd332,
    text_92d06ba85662,
    text_0de00f83cacf,
    text_05a7e9536fa3,
    text_67a5065f267b,
    text_eac5a12c8992,
    text_65693f7108d5,
    text_faf0783a4cef,
    text_592c8cbd7fc9,
    text_070e012967e4,
    text_5d148496581b,
    text_e8fed4d47d62,
    text_aae3c4a0c257,
    text_92797051c40c,
    text_5dc634b07b21,
    text_016c18389868,
    text_36e2e9a2e4a1,
    text_327a658aba96,
    text_b05e4b9892e2,
    text_a1e394cdbcf2,
    text_b8451239c1bb,
    text_de7d3b6c7249,
    text_86642a4557c6,
    text_fd171c24dcfc,
    text_63693d28fdf3,
    text_8c12a8350a0e,
    text_c7362666bdce,
    text_d79df76cab90,
    text_631f359ae660,
    text_988da0ee1c79,
    text_9547b882b1cf,
    text_083a0ab6b295,
    text_49a3bb5d02f6,
    text_98328e62b409,
    text_78887da22764,
    text_515ee981f4a0,
    text_f707420decb3,
    text_cb1e79eee77e,
    text_1999b6d24abb,
    text_58b634557905,
    text_be6ad26a2907,
    text_2cb3fe307efb,
    text_bc5dba82dc68,
    text_8fa4122032f4,
    text_38f053ad5286,
    text_3a2a401438ce,
    text_cd91c90b6565,
    text_b929671ed22f,
    text_7efe1b3a70de,
    text_6b1ac4d74206,
    text_d4a1c2a050f1,
    format_3d34ebe177d6,
    text_b9c5b60f445c,
    text_338907839d78,
    text_878db5df132b,
    text_97abd9bfcbc0,
    text_4ee5ce4fd1a6,
    text_52fa408fc93a,
    text_774f1d6b2910,
    text_d34d90474c92,
    text_becb77371bdf,
    text_7f941e8233a2,
    text_8aa6893911d9,
    text_61d235c5d463,
    text_2690bee9ac93,
    text_d7429b08c9cf,
    text_7511feb9767e,
    text_f56cfcd67f9c,
    text_c97a6f291fe6,
    text_96b3a0fde540,
    account_logout,
    text_89b515f684ce,
    text_72c0b5c79c22,
    text_a0a416aef2e7,
    text_59a007742acf,
    text_dfa644fe2ec0,
    text_bf28dfb51c5d,
    text_fb5f200e68b3,
    text_177460222287,
    text_29c02fa4bd09,
    text_7bc42d578dfb,
    text_9329e1335db1,
    text_79778d4644fa,
    text_531e18f7acb8,
    text_988ada1c5b97,
    text_b3b3f1b6a329,
    text_6d2f60a19929,
    text_81387363cbf9,
    text_c54182000e02,
    text_cb7c102e0609,
    text_679d612cbfb1,
    text_6e3ddb3deb6e,
    text_2295bdb30596,
    text_8474776a5a95,
    text_a8c3522a70b0,
    text_1f91726d3ebc,
    text_43bcd5743f72,
    format_8d561def130a,
    text_a0a04eb3df38,
    text_15c9eafb834f,
    text_d6541f139845,
    text_ffa8517fa9b7,
    text_ca3c4420b9b8,
    text_e7b1ccd0bda3,
    text_d61b3d58a5e7,
    text_82ec67c14936,
    text_589d5004f227,
    text_13e372aa992c,
    text_0cff2209b91a,
    text_aa11114d1a2f,
    text_d738b763f126,
    text_14130edb2ced,
    text_2675dd46965d,
    text_8b56533a0281,
    text_248322604318,
    text_f45e2124d2b3,
    text_cbffec0216d9,
    text_7e774d827d0c,
    text_131283425e90,
    text_50eee55c9937,
    text_872445576c9b,
    text_f6a1af6f6496,
    text_41483c9e8785,
    text_cd8457762e8c,
    text_74c4a12d53da,
    text_47d0719f27c1,
    text_5592e226d3dc,
    text_6fd4ea2ac138,
    text_24e566f7905f,
    text_9ea506c7898d,
    text_28a910fd0f3f,
    text_1447bc999cc2,
    text_cb86a53fa7a6,
    text_e82ba27cb37f,
    text_7dee19807d8f,
    text_e53e2ee5f402,
    text_321d09514a3f,
    text_f3bcbf2e028e,
    text_8dc330a401b6,
    text_993184c04686,
    text_06cb849dea5b,
    text_4be8404a5b20,
    text_de1696e646ee,
    text_928bdfd562d1,
    text_6310111c0383,
    text_a592243bf557,
    format_838449e97408,
    text_75b3b6a69681,
    text_1d3577cf9675,
    text_fea95daa2cd8,
    text_fa2690fb6104,
    text_187e46cf3b71,
    text_44e4555f21d7,
    text_dd322d284113,
    text_fbf33464a790,
    text_25823dfdfd3f,
    text_9f129855c90d,
    text_1acb0e529075,
    text_d70d2d795615,
    text_5c7f069cd852,
    text_c864088e1061,
    text_1d3c268468ff,
    text_0e469bc1ffab,
    text_8dd151936022,
    text_56c43e096bb9,
    text_b48aed6cd968,
    text_fcd548d11d3f,
    text_c23a4b046c4e,
    text_250a7c7f7fe9,
    text_e6701e88678e,
    text_d165c340ec56,
    text_2391d7b29480,
    text_a6eef9f48911,
    text_31b5276a70f5,
    text_b718bc161b9e,
    text_0731f9491612,
    text_fa55e47f28bc,
    text_f125a09fb052,
    text_96408ba3e64d,
    text_d3da6e382b7b,
    text_c4becb06f465,
    text_64ff9fb09fcd,
    text_699df53d9134,
    text_b7504f07794e,
    text_b07222592c31,
    text_685509581d12,
    text_ab55214d3f76,
    text_6a835b3d71f3,
    text_fddd72f44b1a,
    text_6f83baa49c64,
    text_6373daa09bbc,
    text_0a907e4db7e6,
    text_f74b92f4e375,
    text_b6efac56c22b,
    text_93d697d4f295,
    text_b258bdb17ed3,
    format_afd74191ca72,
    text_3adafc73e1d2,
    text_29b4c343a306,
    text_bae472294345,
    text_65815ac74e0f,
    text_941348bfcf12,
    text_5a351482a930,
    text_443deeea74b8,
    text_ae21f41e1594,
    text_0d12062fab6e,
    text_e66b52706c41,
    text_0a1a85c1271a,
    text_7b9c695e1e57,
    text_32a672994436,
    text_5ea656f46842,
    text_9f5a7c3ec8cf,
    text_192eea1785f1,
    text_9bd14215e24e,
    text_89f2f0361773,
    format_6b7e4665ee37,
    format_d70df362599d,
    text_c5dc986b8129,
    text_7c4ad9f5aae7,
    text_86937d1bb9f1,
    text_3958c9bcedb4,
    text_7d06b69aad65,
    text_91082bc0cbdc,
    text_665daedc1ba7,
    text_503b02cb8da5,
    text_a27cb9baf762,
    text_c02cc9f23833,
    text_c75948a71a2d,
    text_4f7293cf5780,
    text_3f6941f28393,
    text_951b90b58d3d,
    text_ad3bf2c81977,
    text_2655b36aa32c,
    text_48743e694ff4,
    text_2a9b0d8ae50f,
    text_ca38497f0734,
    text_e82efffd7b2d,
    text_0766ac45d984,
    text_946c6e906859,
    text_f911d7c42a09,
    text_78535b54c92b,
    text_29f48210ac93,
    text_cc708e53902b,
    text_e0c1b3a8ec7a,
    text_5fb4677a90df,
    text_eabfbd7982f4,
    text_1227743339e4,
    text_9f30c2048bc7,
    text_51add6a204d5,
    text_bc7837ca0bbb,
    text_c19ede0cddae,
    text_a8e9400f558e,
    text_55dd273e4ada,
    text_75454f626ebf,
    text_e847e6618d02,
    text_9398dccd15ef,
    text_8ce15ef5c0a9,
    text_8a8bca7672c8,
    text_ea3eced42f9c,
    text_73b7befc5afa,
    text_00f6d8e48e00,
    text_3a48c2c3e3b8,
    text_0fe100cdea24,
    text_938008426aca,
    text_a748d1afb9b2,
    text_8476a4fa8850,
    text_981230e1e35e,
    text_4a72e6b798a7,
    text_2cced62fbe37,
    text_6c1546f241c8,
    text_61f1cd67e9a3,
    text_c82d6822d030,
    text_78bf2b9b9225,
    text_e5b141057b67,
    text_11a6a5d76e76,
    text_34e7820beb9d,
    text_86a659343e8f,
    text_318c4a9036f3,
    text_68c9cbc200a9,
    text_4f417e40c6d1,
    text_1145531ebd7a,
    text_e6598afab142,
    text_21bd12880c60,
    text_3419a22ae8f0,
    text_b1f76db217bd,
    text_4cdeeb638917,
    text_a803103e88cf,
    text_bd48b6b60f08,
    text_9d08b60ae631,
    text_454d4aebcf48,
    text_e09a66220579,
    text_276cb596ac92,
    text_329f02ad417c,
    text_7e52cd6c1407,
    text_c1259e061304,
    text_88ee345f182d,
    text_7469916c83c5,
    text_65d3d3894fde,
    text_f240dea8c236,
    text_fe4c80e49640,
    text_866744ee20e1,
    text_7221d867e773,
    text_09e66baa1023,
    text_c5cb7fbbb9a5,
    text_6069a7cef83c,
    text_74061dd83395,
    text_b439b4e56bb0,
    text_d50adbf6e0b9,
    text_b964b3c3580f,
    text_1cff2dd80daa,
    text_8db870221ba1,
    text_03708fe63973,
    text_e3ec7a8925bb,
    text_f8f86f78eba4,
    text_d3f1f47d3218,
    text_82ab4ab38d75,
    text_25e99a8def0a,
    text_f5bcc4fdc106,
    text_99018e28b4f5,
    text_f403362f5b06,
    text_47e46ddabacf,
    text_2a65835729e2,
    text_64197e65a1c9,
    text_d8fbdcdc1e91,
    text_0cce97418be8,
    text_2b54916cf17a,
    text_d5b9e3a11d42,
    text_46ca07730cdf,
    text_a6312a1b83ba,
    text_61f6dd684692,
    text_9fec0601e196,
    text_97ab3fa3cf71,
    text_67bfb548ca56,
    text_2f8cf11752bd,
    text_9a3574899319,
    text_a375a0ddd14d,
    text_a2c10c627424,
    text_8d6ea6982b74,
    text_86657c1093a3,
    text_967b4e9dca84,
    text_54753d4394ba,
    text_9c641f40e0f6,
    text_95612a20d459,
    text_69f2db252882,
    text_75712d983c36,
    text_f587875aa61f,
    text_9dbf97d6d529,
    text_7e1d8f3f9e76,
    text_7ceceddd5eb1,
    text_f5603f353dad,
    text_f4ebeba6baa8,
    text_8e1f490a8728,
    text_c5b6e5e70c54,
    text_d0da8aff4010,
    text_7ab236ef6063,
    text_1ea90ff0689b,
    text_12b87e3b4db2,
    text_878e832f0570,
    text_03b0d57113ee,
    text_daaf8ba1096e,
    text_ea8277d04c34,
    text_47fc73d1bf35,
    text_17ae215bc380,
    text_eddf3e7e605e,
    text_611e211b9254,
    text_5e2c83ade19c,
    text_12dfa243b33e,
    text_08aa67bbee2a,
    text_d5b25400556e,
    text_e689b082a308,
    text_94f6599576df,
    text_db44a1fe2fd1,
    text_abefd1a02a01,
    text_649c0357f354,
    text_931d9d5a6b04,
    text_149568c03aa5,
    text_f5bf0241c376,
    text_bdce5ddbe1d3,
    text_af5d165eb42a,
    text_2c2981408a00,
    text_f6d897a5e343,
    text_974bdfc23e33,
    text_135af069de25,
    text_4ccea8691b55,
    text_d6a19d2e814a,
    text_95ff5b1021e8,
    text_5abb68cbb3ee,
    text_23d5cbc3c0e0,
    text_5c2e40bca3fb,
    text_003f88cafd19,
    text_2a9639fad252,
    text_260462be74d1,
    text_05323c282dc5,
    text_b90491b0d105,
    format_63f311d97e40,
    text_1dfb2d843a4b,
    text_1e55b02eb966,
    text_b3bf53045bdc,
    text_eb7524c89b59,
    text_0368f96b438f,
    text_cb2f84efe820,
    text_e4bc4f41bf23,
    text_3c4e01e958ec,
    text_ada70c7f74e9,
    text_1fa88a22344c,
    text_c29fedbad608,
    text_e7fd700f0cb0,
    text_7b83fe622ee7,
    text_64ebb8942651,
    text_d1decdf85c3b,
    text_c7936aa549f3,
    text_d0c32833d55f,
    text_887583bed820,
    text_9e3a00bd25d6,
    text_b000b2b3ef87,
    text_37f16de1385c,
    text_cf2bfba20bfc,
    text_17e99e000a84,
    text_431772a570a9,
    format_21050785023d,
    text_698330b28e93,
    text_ec6cacb8d486,
    text_7e8130682096,
    text_3613801e807e,
    text_906e0c72a3b4,
    text_2dd10ba71f63,
    text_8904de0bfc67,
    text_8b4c29b1f0f6,
    text_31e133b70dc2,
    text_59ca5495819c,
    text_0861b9a398f9,
    text_16009dd36439,
    text_7ed2fc6e7f87,
    text_a54c150e64e9,
    text_484e7e05f519,
    text_36167d33608a,
    text_e4f0b64f490d,
    text_1fb335d2caf7,
    text_41b23f4e8fe0,
    text_14ec971a7899,
    text_dfe5265ec744,
    text_f37ccc1e3278,
    text_ccb46171db2d,
    text_5bdcd0107bdf,
    text_b4e81abb82c3,
    text_8125ff1a95fa,
    text_a6fc13e9473b,
    text_e109aef32077,
    text_795a6fe29020,
    text_46c49ce8a96c,
    text_a75c8aa4206a,
    text_36f2e5cc8da2,
    text_59612200f820,
    text_6672f1a95acb,
    text_ed2595d209e5,
    text_703606665166,
    text_aacb94b9f8cb,
    text_3a731fae4981,
    text_3ec90e9522ae,
    text_bf8629a7be63,
    text_c1e5b4aacabd,
    text_5b0f84fa02d1,
    text_93b036d10054,
    text_92d381e9e27f,
    text_1ac128e79e40,
    text_e974ebd76aac,
    text_3366170495e9,
    text_15aa7009c6f2,
    text_5ebf6333e4cd,
    text_7841d322609a,
    text_d0c8b7c92026,
    text_fbb3425cdeea,
    text_522e4acaf773,
    text_4f96bdc2ea91,
    text_d59bfca8883f,
    text_34e352a86527,
    text_5c91e0906d2b,
    text_522b5b16dc24,
    text_112ea868a35b,
    text_9b8c54ad174a,
    text_e3198594c669,
    text_21c00a2ccfa2,
    text_d153e2c3035c,
    text_d4b0fea5ef5e,
    text_b3edaffbfcc7,
    text_59825af86252,
    text_95cc4b7c9c91,
    text_d8500c556282,
    text_e287db188fec,
    text_52b5719c93bf,
    text_d4add45dd348,
    text_fbf138fe1b5a,
    text_7749ac890d07,
    text_36a9f930995b,
    text_9a8ff9e33a79,
    text_fe34977f1c1d,
    text_fc6edfd5cebe,
    text_b4f08dbb3ac5,
    text_55e6bc158c7d,
    text_7c074caf8735,
    text_f187d8d6bfc6,
    text_0cd10f957b27,
    text_89c9d5704210,
    text_a403d91d1d93,
    text_60b03c070e6f,
    text_1e4beb165475,
    text_12930efb22f3,
    text_66eea532efc0,
    text_c476f4996767,
    text_64a80eb6ce5b,
    text_3a93670cd3c7,
    text_5cb8d6841586,
    text_6ddab36198ac,
    text_f71501099cc4,
    text_8dfc669046e4,
    text_6cac361a9d88,
    text_4d420238b323,
    text_3b74a41eb771,
    text_6475ed5d6ade,
    text_185168f80806,
    text_2ea16ced02c4,
    text_73b4dad6356e,
    text_e443a9f2c748,
    text_5e21cda4898b,
    text_1cab39a10925,
    text_87479d632cb0,
    text_2b9d6b6b7916,
    text_ad09745dadec,
    text_0f71dc23b496,
    text_968ea718e159,
    text_ab79179420ee,
    text_fbfd46e53247,
    text_1bf987f717ef,
    text_e06356df9cbf,
    text_b4ad4b31d4f7,
    text_b5aeb593a9f9,
    text_ab2b2b678ccc,
    text_c93466e60cc4,
    text_596683be71f8,
    text_2aea2dc372bf,
    text_b3d98309e169,
    text_cd953dadaced,
    text_1fe9a8f47a21,
    text_ab0182186a14,
    text_b2bae9b56399,
    text_4038de890cd2,
    text_b2e65fbf129d,
    text_0f5761aef3d3,
    text_9b8c98558df1,
    text_d14bfeb0a316,
    text_2c00c0223035,
    text_bc7a8f5bd5c0,
    text_a842a0ba8b1d,
    text_631a55a22187,
    text_3dd42711b07e,
    text_d26be2999a35,
    text_854cc29ee49a,
    text_083a698e8bdd,
    text_31929c77bbbc,
    text_c7be60663550,
    text_d1e71009180d,
    text_ea1397131af1,
    text_8a4c6b93d372,
    text_bbdeb1d752d0,
    text_8a36678b886f,
    text_3e76be8bc98c,
    format_3f95b308e154,
    text_51a19c9825e6,
    text_67d6351483d1,
    text_63c576bd7637,
    text_35e85a88a0fa,
    text_95aaae7b36b0,
    text_e0b35522cbd0,
    text_141ab31cbb75,
    text_69a24d13a391,
    text_e61d50d522fa,
    text_afeb96c95c63,
    text_8987b66cfbc9,
    text_48eb62b1b116,
    text_c8522eec5d85,
    text_6f5f2828fcf2,
    text_dc5de3fc6954,
    text_2cbe62e265bd,
    text_ce15f1346b55,
    text_cbdfdaa8e710,
    text_437fb367adf5,
    text_5314e6ad0a8f,
    text_746a98fe61fd,
    text_b68ff13bf161,
    text_25ae6cfe3ea0,
    text_46a81f723a28,
    text_2e939b293219,
    text_bc2ae0bd2843,
    text_0e85a9de7d6d,
    text_fc40112dcc6b,
    text_ce9a296bdb67,
    text_cbf88cdc3070,
    text_b119e3358137,
    text_5392fc21c0d3,
    text_5c5f6e089f42,
    text_599bb8087251,
    text_8192485568dd,
    text_ab3e7cbab1a8,
    text_a1315a65ca38,
    text_917a63d23e58,
    text_b84635985b83,
    text_2999be99037f,
    text_9ac2d07cb58e,
    text_3fce236a7ccd,
    text_535e99805ced,
    text_aca867e37332,
    text_bc49db330f23,
    text_b6f6538e49df,
    text_2f6b3c84f920,
    text_763022dc000f,
    text_fb368cca5abe,
    text_836e8b88a455,
    text_a8f7d5d341fb,
    text_4984b636db1a,
    text_4b50b911a4a4,
    text_b9c23f90e92a,
    text_c9c2548db6d8,
    text_7d11b416e34f,
    text_50591f0957ee,
    text_94eb9f878b58,
    text_5fc6fc050d06,
    text_67a07cf5da0e,
    text_e6a502d4ee2b,
    text_129858da9abc,
    text_e00915ec36cf,
    text_b4adb9469c50,
    text_e896842afe7b,
    text_e40bbfa529e7,
    text_120de68a4876,
    text_65ede2372929,
    text_b3d6c9493f41,
    text_a7752b98a99b,
    text_e6abca191b09,
    text_cd049afa6984,
    text_2747228563a9,
    text_26906f613c15,
    text_a9562ef9a9c5,
    text_d8d6fdf5ca72,
    text_b48606a1eeac,
    text_895f00b2273b,
    text_a91a0317a5d6,
    text_b765b14a3118,
    text_2d821b70695a,
    text_894f57ecc265,
    text_40fbc1ab0d10,
    text_a144dcd7df31,
    text_c8756c7737fc,
    text_77db9fa6328b,
    text_028c8faf7935,
    text_c48516c2d4d1,
    text_4108dae42908,
    text_5d33f6812cd4,
    text_18f6e427c723,
    text_cefa283cd307,
    text_895400e35aa6,
    text_0ca10d7c79f2,
    text_5e616c8620d1,
    text_3c1e3421fa35,
    text_376e9c9561e2,
    text_7038382709a2,
    text_42fb54edaf34,
    text_cf55a848d0e2,
    text_75b5481cd1a2,
    text_12bdeb2febff,
    text_26261794dfe5,
    text_2e9c466baa88,
    text_71d8ee4e0bc6,
    text_8889e15c5832,
    text_cf473a776359,
    text_de5049310272,
    text_395ddde85cb3,
    text_64ab8ca6f7d1,
    text_82f595491fa2,
    text_e1eb98be1ea1,
    text_0fec1a89d5a8,
    text_20cd03b0aa71,
    text_8e7fc76e5ae0,
    text_05259033e1e7,
    text_e989f79e0442,
    text_7c2cc959e773,
    text_bebe8d1190be,
    text_efca55591503,
    text_ac3aaa5781dc,
    text_41ffba3860cf,
    text_1bab9e2567d6,
    text_fcd23a2b1bd3,
    text_4de9dc5e06a0,
    text_1f8d39cd6328,
    text_1c5c1a8b7321,
    text_e4b1c0f12b56,
    text_e52c421dff2c,
    text_2b7ab2fd590c,
    text_761e229676b7,
    text_5e535aba42de,
    text_dd1b208f270b,
    text_8ca78e1b4814,
    text_35c2efc6a99d,
    text_68d976ba9e81,
    text_c28daebcd3bf,
    text_490a4c57bf7a,
    text_33547bc78c38,
    text_c49da5be84b7,
    text_d22a20b5f223,
    text_5fe4a18d76e9,
    text_09de2f309ec3,
    text_520b2ae78d67,
    text_803b2a679970,
    text_7ff9b551cfbc,
    text_86c185646c12,
    text_53437dbf427f,
    text_808e1b11e334,
    text_678da4712ae9,
    text_1a4e5a33c6e7,
    text_9adbdd5ac00c,
    text_53c9bf7c39f9,
    text_ac610f52cfdf,
    text_0c372fe12c90,
    text_97098199cc52,
    text_e3f9741e73bf,
    text_c02ab0f896b2,
    text_2b5b12046f6c,
    text_ee6d219bd20f,
    text_be84e1c9d36f,
    text_3a487c73c31b,
    text_621141ef80a1,
    text_2fdcd8a1bdba,
    text_ba767b9a0d5e,
    text_e32082a4e12f,
    text_fcd0612e300b,
    text_cf12b2fabd7e,
    text_4c6c8570d091,
    text_be58b9137dd7,
    text_85454321f228,
    text_d61ca8f948c8,
    text_32ebb1abcc1c,
    text_ba5ec51d07a4,
    text_b1fa64d456bf,
    text_0ebd449a5ce9,
    text_a2a9b91a28ef,
    text_65fe35f47116,
    text_c3f4bea9320d,
    text_8e87c1832a1e,
    text_cd5cdd750175,
    text_042fb068891a,
    text_2b19287411ee,
    text_ecf4dfe1fb25,
    text_408dd141549d,
    text_11735aabd336,
    text_a13e10143f9c,
    text_b548ad60076f,
    text_e984dd22d5e3,
    text_04f471efe1c1,
    text_e0d21ee48bbf,
    text_7a68b6ab2d41,
    text_0435469ff2ca,
    text_6afc863be80c,
    text_7506c95e2fd6,
    text_0319845ca603,
    text_9778ed17625c,
    text_e6375898a5b5,
    text_f1b5427c160c,
    text_802918533a64,
    text_bd9a4d172538,
    text_35cb5e51737d,
    text_ac916da78819,
    text_4748e6b9891c,
    text_1126b74c039f,
    text_324fedf3e688,
    text_6bbd07a24946,
    text_f03f62ba4a5a,
    text_1cf79c5c02d8,
    text_07aba39257cf,
    text_9e8687e29590,
    text_a6419190d700,
    text_9e0ab9989a34,
    text_9b6a410d2fd4,
    text_e9579f397088,
    text_42c85a968ff2,
    text_a92abd249599,
    text_db45f95e898b,
    text_911bee269a92,
    text_9160be1d11fd,
    text_7b938dd0baa1,
    text_bd904ba4e9f5,
    text_9560630f8636,
    text_fdda4c37fb68,
    text_f863f1753616,
    text_08ca6c6d28a0,
    text_8315dc440d8b,
    text_db72fa383443,
    text_de52acd1c81a,
    text_268a03f27704,
    text_384ce99126d0,
    text_06746a73b060,
    text_3377c18a0960,
    text_2f5412466e47,
    text_9d50c961e634,
    text_c40f664ec596,
    text_eb751dedb61d,
    text_c524c2bf4099,
    text_6f26079ce668,
    text_765ece4bf409,
    text_1d97dfd8b2fc,
    text_f6a1f07de0a0,
    text_a386b4b3f356,
    text_7b00ccc5488b,
    text_b65a1b4e036c,
    text_71e6f07218a9,
    text_a432b50514c8,
    text_7647e0a413cb,
    text_f5687ebf71ed,
    text_c4e5cf604afe,
    text_aee307f783b6,
    text_78d0088bdedd,
    text_35a1c9b683d8,
    text_363bc802fb51,
    text_c36e75eccc66,
    text_883fc794a5da,
    text_796a59104e57,
    text_4a9a328e6b5b,
    text_5b1d3659c3d8,
    text_bcdc391af4f9,
    text_c7645d8f947c,
    text_d03ca0340b3d,
    text_012b8e7bb3b3,
    text_975d46ff5255,
    text_ea0c56a7535c,
    text_f307f4a9a432,
    text_1b292af7dfa0,
    text_5856d67fad0a,
    text_ac852c2d9d64,
    text_989d2fe946b8,
    text_2ddbb4f12b8f,
    text_d6e7c047c656,
    text_1706ef5d00c1,
    text_c074ded08bf3,
    text_a7973bda076f,
    format_9ca356a23f7a,
    text_b1c8d490edb2,
    text_f2415eaf96f4,
    text_99bab8fc872f,
    text_38e1bb39e307,
    text_d555aaf8e0a0,
    text_a0fa8bc3a1ab,
    text_11a1d93d127f,
    text_88619bd1891f,
    text_be9fd3bd1ba1,
    text_9a0be82749f7,
    text_dd307ff5e667,
    text_9aaef6f3e9c3,
    text_33f4cefcfd71,
    text_7c61d113156b,
    text_049e4c61b067,
    text_05508133d927,
    text_e357d20c5ae7,
    text_4fdfc489ee16,
    text_6eccd825a0c4,
    text_1313fa70e766,
    text_ea58c94d0d26,
    text_8dfd6e9f41b6,
    text_28867895dae8,
    text_76263ba743f2,
    text_390a9cb6ef20,
    text_c7ffe2197db2,
    text_8cc9dcd7a18e,
    text_be51a88d392d,
    text_dab8b743e1f2,
    text_5a1c9deed686,
    text_3043b5ecb0c3,
    text_3b83b26abcf0,
    text_d00189e07062,
    text_638b8573191f,
    text_530d0a0f20e9,
    text_45822f54a0d0,
    text_f7b3cdaee0a4,
    text_b4ea75ad2e71,
    text_1fa2b828a69e,
    text_6b5fcc9a7cd5,
    text_b7e453cfcea7,
    text_e3a6d4896346,
    text_5e89fc890d9e,
    text_a69eb3885a5b,
    text_dc267e54e1df,
    text_db42134fccc6,
    text_10312842c4e7,
    text_9cf6d41e477e,
    text_e3963cf48bc3,
    text_1ae4d3eba9ba,
    text_9efe7df540e7,
    text_3f86e11c3190,
    text_2ec5f09bb601,
    text_6037c81e20c1,
    text_914c38333ec6,
    text_a1b4ad75b5a1,
    text_c1a1a454512d,
    text_a94b0a08c898,
    text_93865396d0f0,
    text_1d51178c62a6,
    text_5eb3967bfb0e,
    text_b215b3cdccd3,
    text_7f201a60b34b,
    text_a7659ef6327d,
    text_63298350bfb1,
    text_059af5880dc1,
    text_195904575930,
    text_70050e6de11c,
    text_3ac20a5871e1,
    text_8d637ce68405,
    text_4aed2158ed57,
    text_3fb8ed5c09ec,
    text_3e94e3d48de6,
    text_8cd1e858041b,
    text_85d9aa97ab20,
    text_3e6fbac4aaf0,
    text_e91f86d68e00,
    text_fe1f0c9b6301,
    text_28962a621bca,
    text_e5a46d20e71d,
    text_25634673d188,
    text_113ab0e555a2,
    text_a1aa9c6ac26b,
    text_7c12d530db7d,
    text_5e10fc66488f,
    text_86add7acc8b6,
    text_c72e1757d1e6,
    text_a4a0809f295d,
    text_c4e5e84cee8d,
    text_09d532dc89b6,
    text_4f7ffccf7e7d,
    text_53e6049febad,
    text_6061ba58845e,
    text_5b90087ef961,
    text_6f41c3160dce,
    text_712e7c54338d,
    text_42cad11a8844,
    text_25c400b0f133,
    text_b7da574dc0b7,
    text_38adbb3eb81b,
    text_d1a91d934e1c,
    text_2c65dfd06215,
    text_634d86f0abd3,
    text_214e55f2c675,
    text_df4631c953f0,
    text_524bf92925b0,
    text_da8675308c3f,
    text_921b0b990ebd,
    text_8c7d9b94c4ce,
    text_a26d8fb684dc,
    text_59e64a5b7f77,
    text_25b10b0d03ba,
    text_637e02c8cc87,
    text_49a81da8ae60,
    text_c3fd8e948061,
    text_a3dd80a69e93,
    text_f40112f83ec9,
    text_4c1f73ed8563,
    text_a2af9c4ab7db,
    text_36172ff32759,
    text_d6873a3168c7,
    text_64e99494313b,
    text_14c150312619,
    text_3caa4f5c26f5,
    text_1e5a2b09970f,
    text_38dd8a208dd7,
    text_f5d382890abb,
    text_a68f5b3bd878,
    text_a3d642be9271,
    text_0a8d14abd16d,
    text_8479f8b715fa,
    text_02ed709e8539,
    text_9f4ad9f85b6e,
    text_f44e9116c700,
    text_38ffcfa94bb6,
    text_82e1bd88c000,
    text_5eb66690dcf3,
    text_ea981a3518df,
    text_af6c1c6896ae,
    text_d5acb6312ff1,
    text_ad5229f8ee19,
    text_e072ddab3385,
    text_ba991e0be96f,
    text_c15951f9823d,
    text_dcb6f8b3c5b3,
    text_c77ef153369e,
    text_aef30a79f03c,
    text_aa05f1e891b4,
    text_1ac55254f9c7,
    text_104fba439e99,
    text_fe721ecda2f5,
    text_139ca31a21fe,
    text_bb5e08a5ebf0,
    text_7766da227ecc,
    text_54346a917424,
    text_2d40431bc2c6,
    text_0f076f363d5b,
    text_2b19b226827a,
    text_d10610563eab,
    text_050985dab36b,
    text_e0490943e820,
    text_4a9646071ab5,
    text_4d331365b93f,
    text_586075f939b9,
    text_5d42ae33c835,
    text_551172e4a77d,
    text_58959f75f51a,
    text_cc3962f50c27,
    text_cc55eba1583f,
    text_3526235fe98e,
    text_1212e6c5e2b8,
    text_e4927b65d3f9,
    text_e30d72bc4478,
    text_cdc6e8cc2a3a,
    format_93ede2303df6,
    text_c1680ce3f338,
    text_4ad57c605a1b,
    text_b7009556ce7f,
    schoolOverview,
    text_e3ca4bcedb43,
    text_f5c836497867,
    text_b70ec4ed1525,
    integration80c,
    vnext,
    messagingInvitations,
    v71Ui,
    messagingPrivacyDefaults,
    messagingWorkspace,
    text_25c0dfd543f5,
    text_f4044f423956,
    text_fc6eddd72380,
    text_adc12f54cff9,
    text_a517344f3199,
    text_cdb566689830,
    text_757dc74803e0,
    text_d03ebcbee43f,
    text_7e55ad7a8ca8,
    text_3ee0bcbbe619,
    text_a4cef48f2df3,
    text_1ebfb10a5f69,
    text_2637675e9b26,
    text_09ac966bd1cb,
    text_616dd96097f5,
    text_940319dcd7db,
    text_f6aa82db3906,
    text_4b761b981529,
    text_b731da1e2e04,
    text_5d94e336834f,
    text_c17f0b65eb98,
    text_c861d4a9c39f,
    text_e8300534d21f,
    text_d90a435157c3,
    text_4b76e7195c0f,
    text_fe2fa4ad990a,
    text_58b53f9acd41,
    text_dd3d2b04ab97,
    text_f8b9003a2e77,
    text_da4ec17decdd,
    text_844f0342e624,
    text_b5e55332516d,
    text_d8b2159d59fd,
    text_9b009e657294,
    text_01772a20d830,
    text_3c19c6f1ae0d,
    learningReports,
    reportExport,
    scheduleFilters,
    unsavedNavigation,
    privacySettings,
    v5Product,
    v5Parent,
    v5Notifications,
    v5NotificationDevices,
    timeInput,
    v5ScheduleRules,
    v5Lessons,
    v5ClassMembers,
    aiIntegration,
    sourceWorkspace,
    paymentCopy,
    v101Ui,
    serverAlignedUi,
    messengerPdf,
    v7Ui,
    messagingWorkflow,
    v10Ui,
    v102Ui,
    assistantPreparedPrompts,
    v103Ui,
    v104Ui,
    adaptiveUi,
    messagingMediaReview,
    offline_pageTitle,
    offline_heading,
    offline_description,
    offline_retry,
    notification_title,
    notification_description,
  };
}
export type InterfaceCopy = ReturnType<typeof createCopy>;
const catalogs = new Map<Locale, InterfaceCopy>();
export function getInterfaceCopy(locale: Locale): InterfaceCopy {
  let value = catalogs.get(locale);
  if (!value) {
    value = createCopy(locale);
    catalogs.set(locale, value);
  }
  return value;
}
