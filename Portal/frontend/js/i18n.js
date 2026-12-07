/* ── Portal i18n ─────────────────────────────────────────────────────
   Two-language support (IT / EN).
   Long consent-body HTML lives in Portal/frontend/consent_forms/ as
   separate *.en.html / *.it.html files (loaded by portal.js).
   Everything else is swapped via data-i18n / data-i18n-html attributes.
──────────────────────────────────────────────────────────────────── */

var PORTAL_TRANSLATIONS = {
    it: {
        pageTitle: 'English Writing Confidence Experiment · Portale partecipanti',
        portalMeta: 'APPROVAZIONE COMITATO ETICO · UNIVERSITÀ DI TRENTO PROT. 2025-065',
        headerTitle: 'Impara l\'inglese con un detective AI',

        introHow:
            '<h2 class="intro-heading">Come funziona</h2>' +
            '<p>Questo progetto di ricerca esplora diversi modi di imparare l’inglese attraverso storie investigative.' +
            ' Sarai assegnato a uno di due gruppi: uno lavora con un chatbot AI interattivo,' +
            ' l’altro con attività di lettura e scrittura.' +
            ' Entrambi i gruppi seguono la stessa storia.</p>' +
            '<p>Due episodi a settimana, 2 settimane, circa 40–60 minuti ciascuno.' +
            ' Tutto online — telefono o computer.</p>',

        introWho:
            '<h2 class="intro-heading">Chi può partecipare</h2>' +
            '<p>Adulti (18+) con inglese intermedio (B1–B2, nessun certificato richiesto -- puoi leggere e scrivere in inglese, anche se non sempre è facile).</p>',

        consentTitle:  'Prima di partecipare',
        consentIntro:  'Leggi tutti e tre i documenti e conferma il tuo consenso per procedere.',
        toggle1Title:  'Foglio informativo',
        toggle2Title:  'Dichiarazione di consenso',
        toggle3Title:  'Informativa sul trattamento dei dati personali',
        check1Label:   'Ho letto e accetto il foglio informativo.',
        check2Label:   'Presto il mio consenso a partecipare allo studio proposto.',
        check3Label:   'Ho letto e accetto l’informativa sul trattamento dei dati.',
        continueBtn:   'Continua',
        footerContact: 'Domande? <a href="mailto:mariia.goikhman@unitn.it">mariia.goikhman@unitn.it</a>',

        surveyTitle: 'Profilo di apprendente linguistico',
        surveyLead:
            'Rispondi alle domande obbligatorie (contrassegnate con *). Per lettura, parlato e scrittura ci sono due affermazioni ciascuna: seleziona tutte quelle che ti descrivono.',
        surveySubmit: 'Invia e continua',
        studyCodeInstructions:
            '<p><strong>Codice partecipante.</strong> Crealo tu: <strong>due lettere</strong> (prime lettere del tuo nome) seguite da <strong>quattro cifre</strong> ' +
            '(giorno di nascita a due cifre + ultime due cifre del tuo numero di telefono).</p>',
        loginTitle: 'Il tuo codice partecipante',
        loginLead:
            'Crea il tuo codice partecipante qui sotto. Userai lo stesso codice per tutto lo studio.',
        sonaLoginLead: 'Il tuo ID SONA è già inserito. Premi Continua.',
        participantCodeLabel: 'Codice partecipante',
        participantCodePlaceholder: 'due lettere e quattro cifre',
        unlockButton: 'Continua',
        unlockChecking: 'Verifica codice…',
        loginCodeMissing: 'Inserisci il tuo codice partecipante.',
        codeFormatError: 'Il codice deve avere due lettere e quattro cifre: le iniziali del nome, il giorno di nascita e le ultime due cifre del telefono.',
        codeInUse: 'Il codice {code} è già in uso. Se è il tuo, continua. Se è la prima volta, creane un altro.',
        codeInUseContinue: 'È il mio codice',
        loginRequiresSurvey:
            'Completa prima il questionario. Ogni codice partecipante deve essere collegato a un profilo linguistico.',
        loginNetworkError: 'Impossibile contattare il server. Controlla la connessione e riprova.',
        sessionChipPrefix: 'Sessione attiva',
        assignedBlurb: 'Continui con l’attività assegnata per lo studio.',
        assignedContinueBtn: 'Vai all’attività',
        surveyLoadError: 'Impossibile caricare il questionario. Controlla la connessione.',
        surveySubmitError: 'Impossibile contattare il server. Riprova tra poco.',
        surveyValidationError: 'Rispondi a tutte le domande obbligatorie.',
        mearaTitle: 'Verifica del vocabolario',
        mearaLead:
            'Vedrai parole in inglese, una alla volta. Per ogni parola indica se la conosci o no. Non ci sono risposte giuste o sbagliate sullo schermo: rispondi con sincerità.',
        mearaProgress: 'Parola {current} di {total}',
        mearaKnowBtn: 'Conosco questa parola',
        mearaDontKnowBtn: 'Non conosco questa parola',
        mearaLoadError: 'Impossibile caricare il test di vocabolario. Controlla la connessione.',
        mearaRequiresSurvey: 'Completa prima il questionario iniziale.',
        mearaRequiresCompletion: 'Completa prima il test di vocabolario.',
        mearaPosttestTitle: 'Verifica finale del vocabolario',
        mearaPosttestLead:
            'Come all’inizio dello studio, vedrai parole in inglese una alla volta. Indica se le conosci o no — rispondi con sincerità.',
        finalFormsTitle: 'Questionari finali',
        finalFormsLead:
            'Completa entrambi i questionari qui sotto. Si aprono in Google Forms.',
        finalFormsWeeklyBtn: 'Questionario settimanale (3–5 min)',
        finalFormsFinalBtn: 'Questionario finale (circa 10 min)',
        finalFormsInterviewTitle: 'Intervista opzionale',
        finalFormsInterviewLead: 'Se ti va di condividere le tue riflessioni su questa esperienza, puoi iscriverti a un\'intervista opzionale. È online (in Zoom), dura circa 20-30 minuti e può essere condotta in italiano o inglese.',
        finalFormsInterviewLeadEmail: 'Se ti va di condividere le tue riflessioni su questa esperienza, lascia il tuo indirizzo email: ti contatteremo per organizzare un\'intervista opzionale. È online (in Zoom), dura circa 20-30 minuti e può essere condotta in italiano o inglese.',
        finalFormsInterviewBtn: 'Prenota su SONA',
        finalFormsInterviewEmailLabel: 'Indirizzo email',
        finalFormsInterviewEmailPlaceholder: 'es. nome@email.com',
        finalFormsInterviewEmailBtn: 'Lascia la tua email',
        finalFormsInterviewEmailThanks: 'Grazie. Ti contatteremo per organizzare l\'intervista.',
        finalFormsInterviewEmailInvalid: 'Inserisci un indirizzo email valido.',
        finalFormsInterviewEmailError: 'Impossibile inviare. Riprova tra poco.',
        finalFormsThanks: 'Grazie per aver partecipato a questo studio!',
        finalFormsLoadError: 'Impossibile caricare i link dei questionari. Controlla la connessione.',
        sessionClearedHint: 'Sessione azzerata. Inserisci un nuovo codice partecipante.',
        restoringSession: 'Ripristino sessione…',
        sessionRestoredAssigned: 'Sessione ripristinata. Continua con l’attività assegnata.',
        sessionExpired: 'Sessione scaduta. Inserisci di nuovo il codice partecipante.'
    },

    en: {
        pageTitle: 'Writing Confidence Experiment · Participant Portal',
        portalMeta: 'ETHICS APPROVAL · UNIVERSITY OF TRENTO PROT. 2025-065',
        headerTitle: 'Try an AI detective for English learning',

        introHow:
            '<h2 class="intro-heading">How it works</h2>' +
            '<p>This research project explores different ways of learning English through detective stories.' +
            ' You will be assigned to one of two groups: one works with an interactive AI chatbot,' +
            ' the other with reading and writing activities.' +
            ' Both groups follow the same story and the same mystery.</p>' +
            '<p>Two episodes per week, 2 weeks, approximately 40–60 minutes each.' +
            ' All online — phone or computer.</p>',

        introWho:
            '<h2 class="intro-heading">Who can join</h2>' +
            '<p>Adults (18+) with intermediate English (B1–B2, no certificate required — you can read and write in English, even if it is not always easy).</p>',

        consentTitle:  'Before you start',
        consentIntro:  'Please read all three documents and confirm your consent to proceed.',
        toggle1Title:  'Study information sheet',
        toggle2Title:  'Consent declaration',
        toggle3Title:  'Privacy notice for research data processing',
        check1Label:   'I have read and accept the study information sheet.',
        check2Label:   'I give my consent to participate in the proposed study.',
        check3Label:   'I have read and accept the privacy notice.',
        continueBtn:   'Continue',
        footerContact: 'Questions? <a href="mailto:mariia.goikhman@unitn.it">mariia.goikhman@unitn.it</a>',

        surveyTitle: 'Language learner profile',
        surveyLead:
            'Please answer all required questions (marked with *). For Reading, Speaking, and Writing there are two statements each: select all that apply to you.',
        surveySubmit: 'Submit and continue',
        studyCodeInstructions:
            '<p><strong>Participant code.</strong> Create it yourself: <strong>two letters</strong> (first letters of your first name) followed by <strong>four digits</strong> ' +
            '(two-digit day of birth + last two digits of your phone number).</p>',
        loginTitle: 'Your participant code',
        loginLead: 'Create your participant code below. You will use the same code throughout the study.',
        sonaLoginLead: 'Your SONA id is already filled in. Press Continue.',
        participantCodeLabel: 'Participant code',
        participantCodePlaceholder: 'two letters and four digits',
        unlockButton: 'Continue',
        unlockChecking: 'Checking code…',
        loginCodeMissing: 'Please enter your participant code.',
        codeFormatError: 'Use two letters and four digits: the first letters of your name, the day of your birth, and the last two digits of your phone.',
        codeInUse: 'The code {code} is already in use. If it is yours, continue. If this is your first time, create a different code.',
        codeInUseContinue: 'This is my code',
        loginRequiresSurvey:
            'Please complete the questionnaire first. Every participant code must be linked to a language profile.',
        loginNetworkError: 'Could not reach the server. Please check your connection and try again later.',
        sessionChipPrefix: 'Active session',
        assignedBlurb: 'You are continuing in your assigned study activity.',
        assignedContinueBtn: 'Continue to your activity',
        surveyLoadError: 'Could not load the questionnaire. Please check your connection and try again.',
        surveySubmitError: 'Could not reach the server. Please try again later.',
        surveyValidationError: 'Please answer all required questions.',
        mearaTitle: 'Vocabulary check',
        mearaLead:
            'You will see words one at a time. For each word, decide whether you know it or not. Some words are real English words, others are made up.',
        mearaProgress: 'Word {current} of {total}',
        mearaKnowBtn: 'I know this word',
        mearaDontKnowBtn: "I don't know this word",
        mearaLoadError: 'Could not load the vocabulary test. Please check your connection.',
        mearaRequiresSurvey: 'Please complete the initial questionnaire first.',
        mearaRequiresCompletion: 'Please complete the vocabulary check first.',
        mearaPosttestTitle: 'Final vocabulary check',
        mearaPosttestLead:
            'Just like at the start of the study, you will see English words one at a time. Decide whether you know each one — answer honestly.',
        finalFormsTitle: 'Final questionnaires',
        finalFormsLead:
            'Please complete both questionnaires below. They open in Google Forms.',
        finalFormsWeeklyBtn: 'Weekly questionnaire (3–5 min)',
        finalFormsFinalBtn: 'Final questionnaire (about 10 min)',
        finalFormsInterviewTitle: 'Optional interview',
        finalFormsInterviewLead: 'If you\'d like to share your thoughts about this experience, you can sign up for an optional interview. It is online (in Zoom), takes about 20-30 minutes and can be conducted either in Italian or English.',
        finalFormsInterviewLeadEmail: 'If you\'d like to share your thoughts about this experience, leave your email address and we will contact you to arrange an optional interview. It is online (in Zoom), takes about 20-30 minutes and can be conducted either in Italian or English.',
        finalFormsInterviewBtn: 'Sign up on SONA',
        finalFormsInterviewEmailLabel: 'Email address',
        finalFormsInterviewEmailPlaceholder: 'e.g. name@email.com',
        finalFormsInterviewEmailBtn: 'Leave your email',
        finalFormsInterviewEmailThanks: 'Thank you. We will contact you to arrange the interview.',
        finalFormsInterviewEmailInvalid: 'Please enter a valid email address.',
        finalFormsInterviewEmailError: 'Could not send. Please try again later.',
        finalFormsThanks: 'Thank you for taking part in this study!',
        finalFormsLoadError: 'Could not load the questionnaire links. Please check your connection.',
        sessionClearedHint: 'Session cleared. Enter a new participant code.',
        restoringSession: 'Restoring your previous session…',
        sessionRestoredAssigned: 'Session restored. Continue to your assigned activity.',
        sessionExpired: 'Your previous session expired. Please enter your participant code again.'
    }
};

/* ── Core switch function (global so onclick can call it directly) ── */

function portalSwitchLang(lang) {
    var t = PORTAL_TRANSLATIONS[lang];
    if (!t) return;

    // 1. Replace textContent on [data-i18n] elements
    var textEls = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < textEls.length; i++) {
        var key = textEls[i].getAttribute('data-i18n');
        if (t[key] !== undefined) {
            textEls[i].textContent = t[key];
        }
    }

    // 2. Replace innerHTML on [data-i18n-html] elements
    var htmlEls = document.querySelectorAll('[data-i18n-html]');
    for (var j = 0; j < htmlEls.length; j++) {
        var hkey = htmlEls[j].getAttribute('data-i18n-html');
        if (t[hkey] !== undefined) {
            htmlEls[j].innerHTML = t[hkey];
        }
    }

    // 3. Update switcher button state
    var btns = document.querySelectorAll('.lang-btn');
    for (var b = 0; b < btns.length; b++) {
        var active = btns[b].getAttribute('data-lang') === lang;
        if (active) {
            btns[b].classList.add('active');
            btns[b].setAttribute('aria-pressed', 'true');
        } else {
            btns[b].classList.remove('active');
            btns[b].setAttribute('aria-pressed', 'false');
        }
    }

    // 4. Page title and document language
    if (t.pageTitle) {
        document.title = t.pageTitle;
    }
    document.documentElement.lang = lang;

    // 5. Persist choice
    try { localStorage.setItem('portalLang', lang); } catch (e) {}

    var pc = document.getElementById('participantCode');
    if (pc && t.participantCodePlaceholder) {
        pc.setAttribute('placeholder', t.participantCodePlaceholder);
    }
    var ie = document.getElementById('interviewEmail');
    if (ie && t.finalFormsInterviewEmailPlaceholder) {
        ie.setAttribute('placeholder', t.finalFormsInterviewEmailPlaceholder);
    }
}

/* ── Init on load ────────────────────────────────────────────────── */

function portalI18nInit() {
    var lang = 'en';
    try { lang = localStorage.getItem('portalLang') || 'en'; } catch (e) {}
    if (!PORTAL_TRANSLATIONS[lang]) lang = 'en';
    portalSwitchLang(lang);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', portalI18nInit);
} else {
    portalI18nInit();
}
