(function (global) {
    'use strict';

    function createSharedConfig() {
        const isLocalhost = Boolean(
            global.location.hostname === 'localhost' ||
            global.location.hostname === '127.0.0.1' ||
            global.location.protocol === 'file:'
        );

        let apiBaseUrl = null;

        function setApiBase(url) {
            if (!url) {
                return apiBaseUrl;
            }
            apiBaseUrl = url.replace(/\/+$/, '');
            return apiBaseUrl;
        }

        function getApiBase() {
            return apiBaseUrl;
        }

        function resolveApiBase(options = {}) {
            if (options.override) {
                return setApiBase(options.override);
            }

            const local = options.local ?? options.localApiBaseUrl;
            const production = options.production ?? options.productionApiBaseUrl;
            const fallback = options.fallback ?? options.fallbackApiBaseUrl ?? '';

            let resolved = apiBaseUrl;
            if (!resolved) {
                if (isLocalhost && local) {
                    resolved = local;
                } else if (!isLocalhost && production) {
                    resolved = production;
                } else {
                    resolved = local || production || fallback;
                }
            }

            return setApiBase(resolved);
        }

        function getLocalDevApiBase(port = 8000) {
            const hostname = global.location?.hostname;
            if (hostname === 'localhost' || hostname === '127.0.0.1') {
                return `http://${hostname}:${port}`;
            }
            return `http://127.0.0.1:${port}`;
        }

        return {
            isLocalhost,
            getLocalDevApiBase,
            resolveApiBase,
            setApiBase,
            getApiBase
        };
    }

    function createApiClient(config) {
        function ensureBaseUrl() {
            const base = config.getApiBase?.();
            if (!base) {
                throw new Error('API base URL is not configured');
            }
            return base.replace(/\/+$/, '');
        }

        function normalizePath(path) {
            if (!path) {
                return '';
            }
            if (path.startsWith('http://') || path.startsWith('https://')) {
                return path;
            }
            return `/${path}`.replace(/\/{2,}/g, '/');
        }

        async function parseJsonResponse(response) {
            try {
                const text = await response.text();
                if (!text) {
                    return null;
                }
                return JSON.parse(text);
            } catch (error) {
                console.warn('Failed to parse JSON response:', error);
                return null;
            }
        }

        async function request(path, options = {}) {
            const {
                method = 'GET',
                headers = {},
                token,
                body,
                parseJson = true,
                fetchOptions = {}
            } = options;

            const baseUrl = ensureBaseUrl();
            const url = normalizePath(path);
            const fullUrl = url.startsWith('http://') || url.startsWith('https://')
                ? url
                : `${baseUrl}${url}`;

            const finalHeaders = new Headers(headers);
            if (token) {
                finalHeaders.set('Authorization', `Bearer ${token}`);
            }

            const fetchConfig = Object.assign({}, fetchOptions, {
                method,
                headers: finalHeaders
            });

            if (body !== undefined && body !== null) {
                fetchConfig.body = body;
            }

            const response = await fetch(fullUrl, fetchConfig);
            const data = parseJson ? await parseJsonResponse(response) : null;

            return { response, data };
        }

        function get(path, options = {}) {
            return request(path, Object.assign({}, options, { method: 'GET' }));
        }

        function postJson(path, payload = {}, options = {}) {
            const headers = Object.assign({}, options.headers, {
                'Content-Type': 'application/json'
            });

            return request(path, Object.assign({}, options, {
                method: 'POST',
                headers,
                body: JSON.stringify(payload ?? {})
            }));
        }

        return {
            request,
            get,
            postJson
        };
    }

    const sharedConfig = createSharedConfig();

    const API_URL = sharedConfig.resolveApiBase({
        local: sharedConfig.getLocalDevApiBase(8000),
        production: 'https://teach-tell-backend-801526931549.europe-west4.run.app',
        fallback: sharedConfig.getLocalDevApiBase(8000)
    });

    const apiClient = createApiClient(sharedConfig);
    global.API_URL = API_URL;
    global.portalConfig = sharedConfig;

    const DEFAULT_DESTINATIONS = {
        teach: '../../Teach/frontend/index.html',
        tell: '../../Tell/frontend/index.html'
    };

    const destinationsOverride = global.portalDestinations || {};

    function resolveDestination(mode) {
        const isLocal = sharedConfig.isLocalhost;
        const overrideKey = isLocal ? `${mode}Local` : `${mode}Production`;
        const override = destinationsOverride[overrideKey];
        if (override) {
            return override;
        }

        if (!isLocal) {
            const localFallback = destinationsOverride[`${mode}Local`];
            if (localFallback) {
                return localFallback;
            }
        }

        return DEFAULT_DESTINATIONS[mode];
    }

    const CONSENT_STORAGE_KEY = 'portalConsentGiven';
    const STORAGE_STUDY_ARM = 'portalStudyArm';
    const TAB_CODE_CONFIRMED_KEY = 'portalCodeConfirmed';
    const OWNED_CODES_KEY = 'portalOwnedCodes';
    const STORAGE_POSTTEST_PHASE = 'portalMearaPosttest';
    const MEARA_PHASE_PRETEST = 'pretest';
    const MEARA_PHASE_POSTTEST = 'posttest';
    const QUESTIONNAIRE_REMINDER_CODES = new Set(['1234', 'IC0305', 'TEST']);
    const QUESTIONNAIRE_REMINDER_STORAGE_PREFIX = 'portalQuestionnaireReminderDone:';
    const QUESTIONNAIRE_REMINDER_FORM_URL = 'https://forms.gle/dEu9SNmN7LxWLQ5N8';

    function isStudyFlowEnabled() {
        const params = new URLSearchParams(global.location.search || '');
        if (params.get('dev') === '1') {
            return false;
        }
        return !sharedConfig.isLocalhost;
    }

    const CONSENT_DOCUMENTS = [
        {
            id: 1,
            src: {
                en: 'consent_forms/information-sheet.en.html',
                it: 'consent_forms/information-sheet.it.html'
            },
            titleKey: 'toggle1Title',
            titleEn: 'Study information sheet',
            checkKey: 'check1Label',
            checkEn: 'I have read and accept the study information sheet.'
        },
        {
            id: 2,
            src: {
                en: 'consent_forms/consent-declaration.en.html',
                it: 'consent_forms/consent-declaration.it.html'
            },
            titleKey: 'toggle2Title',
            titleEn: 'Consent declaration',
            checkKey: 'check2Label',
            checkEn: 'I give my consent to participate in the proposed study.'
        },
        {
            id: 3,
            src: {
                en: 'consent_forms/privacy-notice.en.html',
                it: 'consent_forms/privacy-notice.it.html'
            },
            titleKey: 'toggle3Title',
            titleEn: 'Privacy notice for research data processing',
            checkKey: 'check3Label',
            checkEn: 'I have read and accept the privacy notice.'
        }
    ];

    function renderConsentBlocks() {
        const root = document.getElementById('consentBlocks');
        if (!root) {
            return [];
        }
        root.innerHTML = CONSENT_DOCUMENTS.map((doc) => `
            <div class="consent-block">
                <button type="button" class="consent-toggle" aria-expanded="false" aria-controls="consentExpandable${doc.id}" id="consentToggle${doc.id}">
                    <span class="consent-toggle-title" data-i18n="${doc.titleKey}">${doc.titleEn}</span>
                    <span class="consent-toggle-icon" aria-hidden="true"></span>
                </button>
                <div class="consent-expandable" id="consentExpandable${doc.id}">
                    <button type="button" class="consent-close" aria-label="Close">×</button>
                    <div class="consent-body" id="consentBody${doc.id}"></div>
                    <label class="consent-checkbox-label">
                        <input type="checkbox" class="consent-checkbox" id="consentCheck${doc.id}" autocomplete="off">
                        <span data-i18n="${doc.checkKey}">${doc.checkEn}</span>
                    </label>
                </div>
            </div>
        `).join('');

        return CONSENT_DOCUMENTS.map((doc) => ({
            ...doc,
            toggle: document.getElementById(`consentToggle${doc.id}`),
            expandable: document.getElementById(`consentExpandable${doc.id}`),
            body: document.getElementById(`consentBody${doc.id}`),
            checkbox: document.getElementById(`consentCheck${doc.id}`)
        }));
    }

    const consentHtmlCache = {};
    let consentLoadSeq = 0;

    function loadConsentBodies(lang) {
        const resolved = lang === 'it' ? 'it' : 'en';
        const seq = ++consentLoadSeq;
        return Promise.all(consentBlocks.map(async (block) => {
            if (!block.body) {
                return;
            }
            const src = block.src[resolved] || block.src.en;
            if (block.loadedSrc === src) {
                return;
            }
            try {
                if (!consentHtmlCache[src]) {
                    const response = await fetch(src);
                    if (!response.ok) {
                        throw new Error(String(response.status));
                    }
                    consentHtmlCache[src] = await response.text();
                }
                if (seq !== consentLoadSeq) {
                    return;
                }
                block.body.innerHTML = consentHtmlCache[src];
                block.loadedSrc = src;
            } catch (err) {
                if (seq !== consentLoadSeq) {
                    return;
                }
                block.body.innerHTML = resolved === 'it'
                    ? '<p>Impossibile caricare questo documento. Aggiorna la pagina.</p>'
                    : '<p>Could not load this document. Please refresh the page.</p>';
                block.loadedSrc = null;
            }
        }));
    }

    const consentBlocks = renderConsentBlocks();
    const originalPortalSwitchLang = global.portalSwitchLang;
    global.portalSwitchLang = function (lang) {
        if (typeof originalPortalSwitchLang === 'function') {
            originalPortalSwitchLang(lang);
        }
        loadConsentBodies(lang);
        applyInterviewSignup();
    };
    const consentView = document.getElementById('consentView');
    const surveyView = document.getElementById('surveyView');
    const surveyForm = document.getElementById('surveyForm');
    const surveyError = document.getElementById('surveyError');
    const mearaView = document.getElementById('mearaView');
    const mearaProgress = document.getElementById('mearaProgress');
    const mearaWordEl = document.getElementById('mearaWord');
    const mearaError = document.getElementById('mearaError');
    const mearaKnowBtn = document.getElementById('mearaKnowBtn');
    const mearaDontKnowBtn = document.getElementById('mearaDontKnowBtn');
    const finalFormsView = document.getElementById('finalFormsView');
    const finalFormsWeeklyLink = document.getElementById('finalFormsWeeklyLink');
    const finalFormsFinalLink = document.getElementById('finalFormsFinalLink');
    const finalFormsError = document.getElementById('finalFormsError');
    const finalFormsInterviewLeadSona = document.getElementById('finalFormsInterviewLeadSona');
    const finalFormsInterviewLeadEmail = document.getElementById('finalFormsInterviewLeadEmail');
    const finalFormsInterviewSona = document.getElementById('finalFormsInterviewSona');
    const finalFormsInterviewEmailForm = document.getElementById('finalFormsInterviewEmailForm');
    const interviewEmailFields = document.getElementById('interviewEmailFields');
    const interviewEmailInput = document.getElementById('interviewEmail');
    const interviewEmailSubmitBtn = document.getElementById('interviewEmailSubmitBtn');
    const interviewEmailError = document.getElementById('interviewEmailError');
    const interviewEmailStatus = document.getElementById('interviewEmailStatus');
    const loginView = document.getElementById('loginView');
    const modeSelectView = document.getElementById('modeSelectView');
    const questionnaireReminderView = document.getElementById('questionnaireReminderView');
    const questionnaireReminderLink = document.getElementById('questionnaireReminderLink');
    const questionnaireReminderDoneBtn = document.getElementById('questionnaireReminderDoneBtn');
    const assignedContinueBtn = document.getElementById('assignedContinueBtn');
    const studyCodeInstructions = document.getElementById('studyCodeInstructions');
    const participantInput = document.getElementById('participantCode');
    const consentContinueButton = document.getElementById('consentContinueButton');
    const loginButton = document.getElementById('loginButton');
    const loginError = document.getElementById('loginError');
    const loginStatus = document.getElementById('loginStatus');
    const codeInUseContinueButton = document.getElementById('codeInUseContinueButton');
    const sessionCodeEl = document.getElementById('sessionCode');
    const modeStatus = document.getElementById('modeStatus');
    const switchCodeButton = document.getElementById('switchCodeButton');

    let cachedQuestionnaire = null;
    let mearaWordOrder = [];
    let mearaResponses = [];
    let mearaIndex = 0;
    let mearaActivePhase = MEARA_PHASE_PRETEST;
    let cachedFinalFormLinks = null;
    let cachedLoginSource = null;
    let interviewContactSubmitted = false;
    let pendingQuestionnaireReminderProceed = null;

    function getUnlockButtonLabel() {
        const lang = (typeof localStorage !== 'undefined' && localStorage.getItem('portalLang')) || 'en';
        if (typeof PORTAL_TRANSLATIONS !== 'undefined' && PORTAL_TRANSLATIONS[lang]) {
            return PORTAL_TRANSLATIONS[lang].unlockButton || 'Unlock access';
        }
        return 'Unlock access';
    }

    function getCheckingLabel() {
        const lang = (typeof localStorage !== 'undefined' && localStorage.getItem('portalLang')) || 'en';
        if (typeof PORTAL_TRANSLATIONS !== 'undefined' && PORTAL_TRANSLATIONS[lang]) {
            return PORTAL_TRANSLATIONS[lang].unlockChecking || 'Checking code…';
        }
        return 'Checking code…';
    }

    function getPortalEpisode() {
        return global.portalParams?.getStoredEpisode?.() ?? null;
    }

    function hasSonaId() {
        return Boolean(global.portalParams?.getStoredSonaId?.());
    }

    function normalizeParticipantCode(code) {
        if (global.portalParams?.normalizeParticipantCode) {
            return global.portalParams.normalizeParticipantCode(code);
        }
        return String(code || '').trim().toUpperCase();
    }

    function isAcceptablePortalCode(code) {
        const normalized = normalizeParticipantCode(code);
        return /^[A-Z]{2}\d{4}$/.test(normalized)
            || isSonaParticipantCode(normalized)
            || /^(?:TEST|ROBERTA|DEMO\d*)$/.test(normalized);
    }

    function isSonaParticipantCode(code) {
        return /^[1-9]\d{1,6}$/.test(normalizeParticipantCode(code));
    }

    function markCodeConfirmed(code) {
        const normalized = normalizeParticipantCode(code);
        if (!normalized) {
            return;
        }
        try {
            sessionStorage.setItem(TAB_CODE_CONFIRMED_KEY, normalized);
        } catch (error) {
            // ignore
        }
        rememberOwnedCode(normalized);
    }

    function isCodeConfirmed(code) {
        try {
            return sessionStorage.getItem(TAB_CODE_CONFIRMED_KEY) === normalizeParticipantCode(code);
        } catch (error) {
            return false;
        }
    }

    function codeOwnedLocally(code) {
        const normalized = normalizeParticipantCode(code);
        if (!normalized) {
            return false;
        }
        try {
            const parsed = JSON.parse(localStorage.getItem(OWNED_CODES_KEY) || '[]');
            return Array.isArray(parsed) && parsed.includes(normalized);
        } catch (error) {
            return false;
        }
    }

    function rememberOwnedCode(code) {
        const normalized = normalizeParticipantCode(code);
        if (!normalized) {
            return;
        }
        let list = [];
        try {
            const parsed = JSON.parse(localStorage.getItem(OWNED_CODES_KEY) || '[]');
            if (Array.isArray(parsed)) {
                list = parsed;
            }
        } catch (error) {
            list = [];
        }
        if (list.includes(normalized)) {
            return;
        }
        list.push(normalized);
        try {
            localStorage.setItem(OWNED_CODES_KEY, JSON.stringify(list));
        } catch (error) {
            // ignore
        }
    }

    function onboardingAlreadyStarted(progress) {
        if (!progress) {
            return false;
        }
        return Boolean(
            progress.questionnaire_done
            || progress.meara_pretest_done
            || progress.meara_done
            || progress.meara_posttest_done
            || progress.study_arm
        );
    }

    function shouldWarnCodeInUse(progress, options = {}) {
        if (!progress || options.acknowledgeExisting || options.loginSource === 'sona') {
            return false;
        }
        if (!onboardingAlreadyStarted(progress)) {
            return false;
        }
        const code = normalizeParticipantCode(localStorage.getItem('participantCode'));
        return !codeOwnedLocally(code);
    }

    function hideCodeInUseContinue() {
        if (codeInUseContinueButton) {
            codeInUseContinueButton.hidden = true;
        }
    }

    function showExistingCodeWarning() {
        const code = normalizeParticipantCode(localStorage.getItem('participantCode'));
        showLoginAfterConsent();
        if (participantInput && code && !hasSonaId()) {
            participantInput.value = code;
        }
        if (loginError) {
            const template = t('codeInUse')
                || 'The code {code} is already in use. If it is yours, continue. If this is your first time, create a different code.';
            loginError.textContent = template.replace('{code}', code);
            loginError.scrollIntoView({ block: 'center' });
        }
        if (codeInUseContinueButton) {
            codeInUseContinueButton.hidden = false;
        }
    }

    function questionnaireReminderStorageKey(code) {
        return QUESTIONNAIRE_REMINDER_STORAGE_PREFIX + normalizeParticipantCode(code);
    }

    function isQuestionnaireReminderDone(code) {
        const normalized = normalizeParticipantCode(code);
        if (!normalized) {
            return false;
        }
        try {
            return localStorage.getItem(questionnaireReminderStorageKey(normalized)) === '1';
        } catch (error) {
            return false;
        }
    }

    function markQuestionnaireReminderDone(code) {
        const normalized = normalizeParticipantCode(code);
        if (!normalized) {
            return;
        }
        try {
            localStorage.setItem(questionnaireReminderStorageKey(normalized), '1');
        } catch (error) {
            console.warn('[Portal] Could not store questionnaire reminder dismissal:', error);
        }
    }

    function consumeTestReminderReset() {
        const params = new URLSearchParams(global.location.search || '');
        if (params.get('resetReminder') !== '1') {
            return;
        }
        try {
            localStorage.removeItem(questionnaireReminderStorageKey('TEST'));
        } catch (error) {
            console.warn('[Portal] Could not reset TEST questionnaire reminder:', error);
        }
    }

    function wantsReminderPreview() {
        const params = new URLSearchParams(global.location.search || '');
        return params.get('previewReminder') === '1';
    }

    function needsQuestionnaireReminder(code) {
        const normalized = normalizeParticipantCode(code);
        return QUESTIONNAIRE_REMINDER_CODES.has(normalized) && !isQuestionnaireReminderDone(normalized);
    }

    function showQuestionnaireReminderView() {
        hideAllMainSections();
        if (questionnaireReminderLink) {
            questionnaireReminderLink.href = QUESTIONNAIRE_REMINDER_FORM_URL;
        }
        if (questionnaireReminderView) {
            questionnaireReminderView.classList.remove('hidden');
        }
    }

    function holdIfQuestionnaireReminderPending(code, proceed) {
        if (!needsQuestionnaireReminder(code)) {
            return false;
        }
        pendingQuestionnaireReminderProceed = typeof proceed === 'function' ? proceed : null;
        showQuestionnaireReminderView();
        return true;
    }

    function handleQuestionnaireReminderDone() {
        const code = normalizeParticipantCode(localStorage.getItem('participantCode'));
        markQuestionnaireReminderDone(code);
        const proceed = pendingQuestionnaireReminderProceed;
        pendingQuestionnaireReminderProceed = null;
        if (questionnaireReminderView) {
            questionnaireReminderView.classList.add('hidden');
        }
        if (typeof proceed === 'function') {
            proceed();
            return;
        }
        const arm = localStorage.getItem(STORAGE_STUDY_ARM);
        if (arm) {
            navigateTo(arm, { episode: getPortalEpisode() });
        }
    }

    function setLoading(isLoading) {
        if (isLoading) {
            loginButton.classList.add('loading');
            loginButton.disabled = true;
            loginButton.textContent = getCheckingLabel();
        } else {
            loginButton.classList.remove('loading');
            loginButton.disabled = false;
            loginButton.textContent = getUnlockButtonLabel();
        }
    }

    function clearMessages() {
        loginError.textContent = '';
        loginStatus.textContent = '';
        modeStatus.textContent = '';
    }

    function persistSession(token, participantCode) {
        if (!token || !participantCode) {
            return;
        }
        localStorage.setItem('sessionToken', token);
        localStorage.setItem('participantCode', participantCode);
    }

    function clearStoredSession() {
        localStorage.removeItem('sessionToken');
        localStorage.removeItem('participantCode');
    }

    function storeStudyArm(arm) {
        if (arm) {
            localStorage.setItem(STORAGE_STUDY_ARM, arm);
        }
    }

    function getPortalLang() {
        return localStorage.getItem('portalLang') || 'en';
    }

    function t(key) {
        const lang = getPortalLang();
        if (typeof PORTAL_TRANSLATIONS !== 'undefined' && PORTAL_TRANSLATIONS[lang] && PORTAL_TRANSLATIONS[lang][key]) {
            return PORTAL_TRANSLATIONS[lang][key];
        }
        return null;
    }

    function getSessionToken() {
        return localStorage.getItem('sessionToken');
    }

    function clearStudyProgress() {
        localStorage.removeItem(STORAGE_STUDY_ARM);
        clearPosttestIntent();
        cachedFinalFormLinks = null;
        mearaWordOrder = [];
        mearaResponses = [];
        mearaIndex = 0;
        mearaActivePhase = MEARA_PHASE_PRETEST;
        resetSurveyForm();
    }

    function setPosttestIntent() {
        try {
            sessionStorage.setItem(STORAGE_POSTTEST_PHASE, '1');
        } catch (error) {
            console.warn('[Portal] Could not store posttest intent:', error);
        }
    }

    function clearPosttestIntent() {
        try {
            sessionStorage.removeItem(STORAGE_POSTTEST_PHASE);
        } catch (error) {
            // ignore
        }
    }

    function wantsPosttestFunnel() {
        try {
            return sessionStorage.getItem(STORAGE_POSTTEST_PHASE) === '1';
        } catch (error) {
            return false;
        }
    }

    function consumePosttestPhaseFromLocation(options = {}) {
        try {
            const url = new URL(global.location.href);
            const phase = String(url.searchParams.get('phase') || '').trim().toLowerCase();
            if (phase === MEARA_PHASE_POSTTEST) {
                setPosttestIntent();
                if (options.cleanUrl !== false) {
                    url.searchParams.delete('phase');
                    const cleaned = `${url.pathname}${url.search}${url.hash}`;
                    global.history.replaceState({}, '', cleaned || url.pathname);
                }
                return true;
            }
        } catch (error) {
            console.warn('[Portal] Could not consume posttest phase:', error);
        }
        return false;
    }

    function isMearaPretestDone(progress) {
        if (!progress) {
            return false;
        }
        if (typeof progress.meara_pretest_done === 'boolean') {
            return progress.meara_pretest_done;
        }
        return Boolean(progress.meara_done);
    }

    function isMearaPosttestDone(progress) {
        return Boolean(progress && progress.meara_posttest_done);
    }

    function cacheFormLinksFromProgress(progress) {
        if (!progress) {
            return;
        }
        const weekly = progress.weekly_questionnaire_link;
        const finalLink = progress.final_questionnaire_link;
        if (weekly || finalLink) {
            cachedFinalFormLinks = {
                weekly: weekly || null,
                final: finalLink || null
            };
        }
    }

    function cacheInterviewStateFromProgress(progress) {
        if (!progress) {
            return;
        }
        if (Object.prototype.hasOwnProperty.call(progress, 'login_source')) {
            cachedLoginSource = progress.login_source || null;
        }
        if (typeof progress.interview_contact_submitted === 'boolean') {
            interviewContactSubmitted = progress.interview_contact_submitted;
        }
    }

    function isSonaParticipant() {
        return String(cachedLoginSource || '').toLowerCase() === 'sona';
    }

    function applyInterviewSignup() {
        const sona = isSonaParticipant();
        if (finalFormsInterviewLeadSona) {
            finalFormsInterviewLeadSona.hidden = !sona;
        }
        if (finalFormsInterviewLeadEmail) {
            finalFormsInterviewLeadEmail.hidden = sona;
        }
        if (finalFormsInterviewSona) {
            finalFormsInterviewSona.hidden = !sona;
        }
        if (finalFormsInterviewEmailForm) {
            finalFormsInterviewEmailForm.hidden = sona;
        }
        if (interviewEmailFields) {
            interviewEmailFields.hidden = sona || interviewContactSubmitted;
        }
        if (interviewEmailError && (sona || interviewContactSubmitted)) {
            interviewEmailError.textContent = '';
        }
        if (interviewEmailStatus) {
            if (!sona && interviewContactSubmitted) {
                interviewEmailStatus.hidden = false;
                interviewEmailStatus.textContent =
                    t('finalFormsInterviewEmailThanks') ||
                    'Thank you. We will contact you to arrange the interview.';
            } else {
                interviewEmailStatus.hidden = true;
                interviewEmailStatus.textContent = '';
            }
        }
    }

    function shuffleWords(words) {
        const copy = words.slice();
        for (let i = copy.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = copy[i];
            copy[i] = copy[j];
            copy[j] = tmp;
        }
        return copy;
    }

    function formatMearaProgress(current, total) {
        const template = t('mearaProgress') || 'Word {current} of {total}';
        return template.replace('{current}', String(current)).replace('{total}', String(total));
    }

    function updateMearaProgressLabel() {
        if (!mearaProgress) {
            return;
        }
        const total = mearaWordOrder.length;
        if (!total) {
            mearaProgress.textContent = '';
            return;
        }
        mearaProgress.textContent = formatMearaProgress(Math.min(mearaIndex + 1, total), total);
    }

    function renderCurrentMearaWord() {
        if (!mearaWordEl) {
            return;
        }
        const word = mearaWordOrder[mearaIndex];
        mearaWordEl.textContent = word || '';
        updateMearaProgressLabel();
    }

    function setMearaButtonsDisabled(disabled) {
        if (mearaKnowBtn) {
            mearaKnowBtn.disabled = disabled;
        }
        if (mearaDontKnowBtn) {
            mearaDontKnowBtn.disabled = disabled;
        }
    }

    async function loadMearaWords() {
        const { response, data } = await apiClient.get('/api/study/meara/words');
        if (!response.ok) {
            throw new Error((data && (data.detail || data.message)) || 'Could not load vocabulary test');
        }
        const words = (data && data.words) || [];
        if (!Array.isArray(words) || words.length === 0) {
            throw new Error('Vocabulary test is empty');
        }
        return words;
    }

    async function fetchPortalProgress() {
        const token = getSessionToken();
        if (!token) {
            return null;
        }
        const { response, data } = await apiClient.get('/api/study/progress', { token });
        if (!response.ok) {
            return null;
        }
        cacheFormLinksFromProgress(data);
        cacheInterviewStateFromProgress(data);
        return data;
    }

    async function enterExitFunnelIfNeeded(progress, options = {}) {
        if (!wantsPosttestFunnel()) {
            return false;
        }
        cacheFormLinksFromProgress(progress);
        cacheInterviewStateFromProgress(progress);
        if (!isMearaPosttestDone(progress)) {
            showMearaView(MEARA_PHASE_POSTTEST);
            return true;
        }
        await showFinalFormsView(progress);
        return true;
    }

    async function finalizeStudyAndNavigate(options = {}) {
        const token = getSessionToken();
        if (!token) {
            if (mearaError) {
                mearaError.textContent = t('loginCodeMissing') || 'Please enter your participant code.';
            }
            showLoginAfterConsent();
            return false;
        }
        try {
            const { response, data } = await apiClient.postJson('/api/study/onboarding/assign', {}, { token });
            if (!response.ok) {
                const detail =
                    (data && (data.detail || data.error || data.message)) ||
                    'Could not assign your study activity.';
                if (mearaError) {
                    mearaError.textContent = detail;
                }
                if (loginError) {
                    loginError.textContent = detail;
                }
                return false;
            }
            const arm = data && data.arm;
            if (!arm) {
                return false;
            }
            storeStudyArm(arm);
            if (options.navigate !== false) {
                navigateTo(arm, { episode: options.episode ?? getPortalEpisode() });
            }
            return true;
        } catch (err) {
            console.error('[Portal] Arm assignment failed:', err);
            const msg =
                t('loginNetworkError') ||
                'Could not reach the server. Please check your connection or try again later.';
            if (mearaError) {
                mearaError.textContent = msg;
            }
            return false;
        }
    }

    async function resumePortalProgress(options = {}) {
        const reminderCode = normalizeParticipantCode(localStorage.getItem('participantCode'));
        if (holdIfQuestionnaireReminderPending(reminderCode, () => {
            resumePortalProgress(options);
        })) {
            return true;
        }

        const progress = await fetchPortalProgress();

        if (await enterExitFunnelIfNeeded(progress, options)) {
            return true;
        }

        if (!isStudyFlowEnabled()) {
            return false;
        }

        if (!progress) {
            showLoginAfterConsent();
            if (loginError) {
                loginError.textContent = t('loginNetworkError')
                    || 'Could not reach the server. Please check your connection and try again later.';
            }
            return true;
        }

        if (shouldWarnCodeInUse(progress, options)) {
            showExistingCodeWarning();
            return true;
        }

        markCodeConfirmed(localStorage.getItem('participantCode'));

        // Participants with an assigned arm go straight to their game:
        // onboarding steps (questionnaire, vocabulary test) are for new participants only.
        if (progress && progress.study_arm) {
            storeStudyArm(progress.study_arm);
            if (options.navigate !== false) {
                const episode = options.episode ?? getPortalEpisode();
                if (episode) {
                    navigateTo(progress.study_arm, { episode });
                } else if (options.showContinueView) {
                    const code = localStorage.getItem('participantCode');
                    showContinueView(code, progress.study_arm, options);
                } else {
                    navigateTo(progress.study_arm, { episode });
                }
            }
            return true;
        }
        if (!progress.questionnaire_done) {
            showSurveyView();
            return true;
        }
        if (!isMearaPretestDone(progress)) {
            showMearaView(MEARA_PHASE_PRETEST);
            return true;
        }
        return finalizeStudyAndNavigate(options);
    }

    async function finishMearaTest() {
        const token = getSessionToken();
        if (!token) {
            showLoginAfterConsent();
            return;
        }
        setMearaButtonsDisabled(true);
        if (mearaError) {
            mearaError.textContent = '';
        }
        const phase = mearaActivePhase || MEARA_PHASE_PRETEST;
        try {
            const { response, data } = await apiClient.postJson(
                '/api/study/meara/submit',
                {
                    phase,
                    word_order: mearaWordOrder.slice(),
                    responses: mearaResponses.slice()
                },
                { token }
            );
            if (!response.ok) {
                const detail =
                    (data && (data.detail || data.error || data.message)) ||
                    'Could not save vocabulary test results.';
                if (mearaError) {
                    mearaError.textContent = detail;
                }
                return;
            }
            if (phase === MEARA_PHASE_POSTTEST) {
                await showFinalFormsView();
                return;
            }
            await finalizeStudyAndNavigate();
        } catch (err) {
            console.error('[Portal] Meara submit failed:', err);
            if (mearaError) {
                mearaError.textContent =
                    t('loginNetworkError') ||
                    'Could not reach the server. Please check your connection or try again later.';
            }
        } finally {
            setMearaButtonsDisabled(false);
        }
    }

    function handleMearaAnswer(knows) {
        const word = mearaWordOrder[mearaIndex];
        if (!word) {
            return;
        }
        mearaResponses.push({ word, knows });
        mearaIndex += 1;
        if (mearaIndex >= mearaWordOrder.length) {
            finishMearaTest();
            return;
        }
        renderCurrentMearaWord();
    }

    async function startMearaTest() {
        if (mearaError) {
            mearaError.textContent = '';
        }
        setMearaButtonsDisabled(true);
        try {
            const words = await loadMearaWords();
            mearaWordOrder = shuffleWords(words);
            mearaResponses = [];
            mearaIndex = 0;
            renderCurrentMearaWord();
            setMearaButtonsDisabled(false);
        } catch (err) {
            console.error('[Portal] Meara load failed:', err);
            if (mearaError) {
                mearaError.textContent = t('mearaLoadError') || 'Could not load the vocabulary test.';
            }
            setMearaButtonsDisabled(true);
        }
    }

    function applyMearaPhaseCopy(phase) {
        const titleEl = document.getElementById('mearaTitle');
        const leadEl = mearaView ? mearaView.querySelector('.meara-lead') : null;
        if (phase === MEARA_PHASE_POSTTEST) {
            if (titleEl) {
                titleEl.textContent = t('mearaPosttestTitle') || t('mearaTitle') || titleEl.textContent;
            }
            if (leadEl) {
                leadEl.textContent = t('mearaPosttestLead') || t('mearaLead') || leadEl.textContent;
            }
            return;
        }
        if (titleEl) {
            titleEl.textContent = t('mearaTitle') || titleEl.textContent;
        }
        if (leadEl) {
            leadEl.textContent = t('mearaLead') || leadEl.textContent;
        }
    }

    function showMearaView(phase = MEARA_PHASE_PRETEST) {
        const isPosttest = phase === MEARA_PHASE_POSTTEST;
        if (!isStudyFlowEnabled() && !isPosttest) {
            showLoginAfterConsent();
            return;
        }
        if (!getStoredSession()) {
            showLoginAfterConsent();
            return;
        }
        mearaActivePhase = isPosttest ? MEARA_PHASE_POSTTEST : MEARA_PHASE_PRETEST;
        if (mearaActivePhase === MEARA_PHASE_POSTTEST) {
            setPosttestIntent();
        }
        clearMessages();
        hideAllMainSections();
        if (mearaView) {
            mearaView.classList.remove('hidden');
        }
        const lang = getPortalLang();
        if (typeof portalSwitchLang === 'function') {
            portalSwitchLang(lang);
        }
        applyMearaPhaseCopy(mearaActivePhase);
        startMearaTest();
    }

    async function showFinalFormsView(progress = null) {
        if (!getStoredSession()) {
            showLoginAfterConsent();
            return;
        }
        clearMessages();
        hideAllMainSections();
        if (finalFormsError) {
            finalFormsError.textContent = '';
        }

        cacheInterviewStateFromProgress(progress);
        let links = cachedFinalFormLinks;
        if ((!links || !links.weekly || !links.final) && progress) {
            cacheFormLinksFromProgress(progress);
            links = cachedFinalFormLinks;
        }
        if (!links || !links.weekly || !links.final) {
            const fresh = await fetchPortalProgress();
            links = cachedFinalFormLinks;
            if (!links && fresh) {
                cacheFormLinksFromProgress(fresh);
                cacheInterviewStateFromProgress(fresh);
                links = cachedFinalFormLinks;
            }
        }

        if (finalFormsWeeklyLink) {
            const weeklyItem = finalFormsWeeklyLink.closest('li');
            if (links && links.weekly) {
                finalFormsWeeklyLink.href = links.weekly;
                if (weeklyItem) {
                    weeklyItem.hidden = false;
                }
            } else {
                finalFormsWeeklyLink.removeAttribute('href');
                if (weeklyItem) {
                    weeklyItem.hidden = true;
                }
            }
        }
        if (finalFormsFinalLink) {
            const finalItem = finalFormsFinalLink.closest('li');
            if (links && links.final) {
                finalFormsFinalLink.href = links.final;
                if (finalItem) {
                    finalItem.hidden = false;
                }
            } else {
                finalFormsFinalLink.removeAttribute('href');
                if (finalItem) {
                    finalItem.hidden = true;
                }
            }
        }
        if ((!links || !links.weekly || !links.final) && finalFormsError) {
            finalFormsError.textContent =
                t('finalFormsLoadError') || 'Could not load the questionnaire links.';
        }

        applyInterviewSignup();
        if (finalFormsView) {
            finalFormsView.classList.remove('hidden');
        }
        const lang = getPortalLang();
        if (typeof portalSwitchLang === 'function') {
            portalSwitchLang(lang);
        }
        // Keep intent so a refresh stays on the exit funnel (forms) instead of bouncing to the game.
        setPosttestIntent();
    }

    function isValidInterviewEmail(raw) {
        const email = String(raw || '').trim();
        return Boolean(email) && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    async function handleInterviewEmailSubmit(event) {
        event.preventDefault();
        if (interviewEmailError) {
            interviewEmailError.textContent = '';
        }
        const email = interviewEmailInput ? interviewEmailInput.value.trim() : '';
        if (!isValidInterviewEmail(email)) {
            if (interviewEmailError) {
                interviewEmailError.textContent =
                    t('finalFormsInterviewEmailInvalid') || 'Please enter a valid email address.';
            }
            return;
        }
        const token = getSessionToken();
        if (!token) {
            showLoginAfterConsent();
            return;
        }
        if (interviewEmailSubmitBtn) {
            interviewEmailSubmitBtn.disabled = true;
        }
        try {
            const { response } = await apiClient.postJson(
                '/api/study/interview-contact',
                { email: email },
                { token: token }
            );
            if (!response.ok) {
                if (interviewEmailError) {
                    interviewEmailError.textContent =
                        (response.status === 400
                            ? t('finalFormsInterviewEmailInvalid')
                            : t('finalFormsInterviewEmailError')) ||
                        'Could not send. Please try again later.';
                }
                return;
            }
            interviewContactSubmitted = true;
            applyInterviewSignup();
        } catch (err) {
            console.error('[Portal] Interview contact submit failed:', err);
            if (interviewEmailError) {
                interviewEmailError.textContent =
                    t('finalFormsInterviewEmailError') ||
                    'Could not send. Please try again later.';
            }
        } finally {
            if (interviewEmailSubmitBtn) {
                interviewEmailSubmitBtn.disabled = false;
            }
        }
    }

    function resetSurveyForm() {
        cachedQuestionnaire = null;
        if (surveyForm) {
            surveyForm.innerHTML = '';
        }
    }

    function resolveStudyArm(serverArm) {
        return serverArm || localStorage.getItem(STORAGE_STUDY_ARM) || null;
    }

    function getStoredSession() {
        const token = localStorage.getItem('sessionToken');
        const code = localStorage.getItem('participantCode');
        if (!token || !code) {
            return null;
        }
        return { token, code };
    }

    function hasConsentGiven() {
        return localStorage.getItem(CONSENT_STORAGE_KEY) === 'true';
    }

    function setConsentGiven() {
        localStorage.setItem(CONSENT_STORAGE_KEY, 'true');
    }

    function clearConsentGiven() {
        localStorage.removeItem(CONSENT_STORAGE_KEY);
    }

    function updateConsentToggleAccepted(toggle, checkbox) {
        if (!toggle || !checkbox) {
            return;
        }
        toggle.classList.toggle('is-accepted', checkbox.checked);
    }

    function resetConsentUI() {
        consentBlocks.forEach((block) => {
            if (block.checkbox) {
                block.checkbox.checked = false;
            }
            updateConsentToggleAccepted(block.toggle, block.checkbox);
            closeExpandable(block.toggle, block.expandable);
        });
        updateConsentContinueButton();
    }

    function showConsentView() {
        clearMessages();
        hideAllMainSections();
        if (consentView) {
            consentView.classList.remove('hidden');
        }
        resetConsentUI();
        const lang = getPortalLang();
        if (typeof portalSwitchLang === 'function') {
            portalSwitchLang(lang);
        }
        if (consentBlocks[0]?.toggle) {
            consentBlocks[0].toggle.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    function hideAllMainSections() {
        [consentView, surveyView, mearaView, finalFormsView, loginView, modeSelectView, questionnaireReminderView].forEach((el) => {
            if (!el) {
                return;
            }
            el.classList.add('hidden');
            if (el === modeSelectView) {
                el.classList.remove('active');
            }
        });
    }

    function hideConsentOnly() {
        if (consentView) {
            consentView.classList.add('hidden');
        }
    }

    function showLoginDev() {
        hideAllMainSections();
        hideCodeInUseContinue();
        if (studyCodeInstructions) {
            studyCodeInstructions.classList.add('hidden');
        }
        loginView.classList.remove('hidden');
    }

    function showLoginAfterConsent() {
        hideAllMainSections();
        hideCodeInUseContinue();
        const sonaId = global.portalParams?.getStoredSonaId?.();
        if (studyCodeInstructions) {
            if (sonaId) {
                studyCodeInstructions.classList.add('hidden');
            } else {
                studyCodeInstructions.classList.remove('hidden');
            }
        }
        const lead = loginView.querySelector('[data-i18n="loginLead"], [data-i18n="sonaLoginLead"]');
        if (lead) {
            lead.setAttribute('data-i18n', sonaId ? 'sonaLoginLead' : 'loginLead');
        }
        loginView.classList.remove('hidden');
        const lang = localStorage.getItem('portalLang') || 'en';
        if (typeof portalSwitchLang === 'function') {
            portalSwitchLang(lang);
        }
        if (participantInput) {
            if (sonaId) {
                participantInput.value = sonaId;
            }
            participantInput.focus();
        }
    }

    function renderQuestionField(q) {
        const wrap = document.createElement('fieldset');
        wrap.className = 'survey-fieldset';
        wrap.dataset.questionId = q.question_id;

        const leg = document.createElement('legend');
        leg.className = 'survey-legend';
        leg.appendChild(document.createTextNode(q.text_en));
        if (q.required) {
            const star = document.createElement('span');
            star.className = 'survey-required-mark';
            star.setAttribute('aria-hidden', 'true');
            star.textContent = ' *';
            leg.appendChild(star);
        }
        wrap.appendChild(leg);

        if (q.type === 'single_select') {
            (q.options_en || []).forEach((label, idx) => {
                const row = document.createElement('label');
                row.className = 'survey-option';
                const inp = document.createElement('input');
                inp.type = 'radio';
                inp.name = q.question_id;
                inp.value = String(idx);
                if (q.required) {
                    inp.required = true;
                }
                const span = document.createElement('span');
                span.className = 'survey-option-text';
                span.textContent = label;
                row.appendChild(inp);
                row.appendChild(span);
                wrap.appendChild(row);
            });
        } else if (q.type === 'multi_select') {
            (q.options_en || []).forEach((label, idx) => {
                const row = document.createElement('label');
                row.className = 'survey-option';
                const inp = document.createElement('input');
                inp.type = 'checkbox';
                inp.name = q.question_id;
                inp.value = String(idx);
                const span = document.createElement('span');
                span.className = 'survey-option-text';
                span.textContent = label;
                row.appendChild(inp);
                row.appendChild(span);
                wrap.appendChild(row);
            });
        } else if (q.type === 'open_text') {
            const ta = document.createElement('textarea');
            ta.className = 'survey-textarea';
            ta.name = q.question_id;
            ta.rows = 3;
            if (q.required) {
                ta.required = true;
            }
            wrap.appendChild(ta);
        }

        return wrap;
    }

    async function ensureQuestionnaire() {
        if (cachedQuestionnaire) {
            return cachedQuestionnaire;
        }
        const { response, data } = await apiClient.get('/api/study/questionnaire');
        if (!response.ok) {
            throw new Error((data && (data.detail || data.message)) || 'Could not load questionnaire');
        }
        cachedQuestionnaire = data.questions || [];
        return cachedQuestionnaire;
    }

    async function loadAndRenderSurvey() {
        surveyError.textContent = '';
        const questions = await ensureQuestionnaire();
        surveyForm.innerHTML = '';
        questions.forEach((q) => {
            surveyForm.appendChild(renderQuestionField(q));
        });
    }

    function showSurveyView() {
        if (isStudyFlowEnabled() && !getStoredSession()) {
            showLoginAfterConsent();
            return;
        }
        clearMessages();
        hideAllMainSections();
        surveyView.classList.remove('hidden');
        surveyError.textContent = '';
        loadAndRenderSurvey().catch((err) => {
            console.error('[Portal] Survey load failed:', err);
            surveyError.textContent =
                (typeof PORTAL_TRANSLATIONS !== 'undefined' &&
                    PORTAL_TRANSLATIONS[localStorage.getItem('portalLang') || 'en']?.surveyLoadError) ||
                'Could not load the questionnaire. Please check your connection and try again.';
        });
    }

    function collectSurveyAnswers() {
        const questions = cachedQuestionnaire;
        if (!questions) {
            return null;
        }
        const answers = {};
        for (let i = 0; i < questions.length; i += 1) {
            const q = questions[i];
            if (q.type === 'single_select') {
                const sel = surveyForm.querySelector(`input[name="${q.question_id}"]:checked`);
                if (!sel) {
                    if (q.required) {
                        return null;
                    }
                    answers[q.question_id] = null;
                } else {
                    answers[q.question_id] = parseInt(sel.value, 10);
                }
            } else if (q.type === 'multi_select') {
                const sels = surveyForm.querySelectorAll(`input[name="${q.question_id}"]:checked`);
                if (q.required && sels.length === 0) {
                    return null;
                }
                answers[q.question_id] = Array.from(sels).map((el) => parseInt(el.value, 10));
            } else if (q.type === 'open_text') {
                const ta = surveyForm.querySelector(`textarea[name="${q.question_id}"]`);
                const v = (ta && ta.value.trim()) || '';
                if (q.required && !v) {
                    return null;
                }
                answers[q.question_id] = v;
            }
        }
        return answers;
    }

    async function handleSurveySubmit(event) {
        event.preventDefault();
        surveyError.textContent = '';
        const answers = collectSurveyAnswers();
        if (!answers) {
            const lang = localStorage.getItem('portalLang') || 'en';
            const msg =
                (typeof PORTAL_TRANSLATIONS !== 'undefined' && PORTAL_TRANSLATIONS[lang]?.surveyValidationError) ||
                'Please answer all required questions.';
            surveyError.textContent = msg;
            return;
        }

        const submitBtn = document.getElementById('surveySubmitButton');
        if (submitBtn) {
            submitBtn.disabled = true;
        }
        try {
            const token = getSessionToken();
            if (!token) {
                showLoginAfterConsent();
                return;
            }
            const { response, data } = await apiClient.postJson('/api/study/onboarding', { answers }, { token });
            if (!response.ok) {
                const detail =
                    (data && (data.detail || data.error || data.message)) ||
                    'Submission failed. Please check your answers.';
                surveyError.textContent = detail;
                return;
            }
            showMearaView(MEARA_PHASE_PRETEST);
        } catch (err) {
            console.error('[Portal] Onboarding submit failed:', err);
            const lang = localStorage.getItem('portalLang') || 'en';
            surveyError.textContent =
                (typeof PORTAL_TRANSLATIONS !== 'undefined' && PORTAL_TRANSLATIONS[lang]?.surveySubmitError) ||
                'Could not reach the server. Please try again later.';
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
            }
        }
    }

    function updateConsentContinueButton() {
        if (!consentContinueButton) {
            return;
        }
        const allChecked = consentBlocks.length > 0 && consentBlocks.every((block) => block.checkbox && block.checkbox.checked);
        consentContinueButton.disabled = !allChecked;
    }

    function showContinueView(participantCode, arm, options = {}) {
        if (holdIfQuestionnaireReminderPending(participantCode, () => {
            navigateTo(arm, { episode: getPortalEpisode() });
        })) {
            return;
        }
        sessionCodeEl.textContent = participantCode ?? '—';
        if (consentView) {
            consentView.classList.add('hidden');
        }
        if (surveyView) {
            surveyView.classList.add('hidden');
        }
        if (mearaView) {
            mearaView.classList.add('hidden');
        }
        if (finalFormsView) {
            finalFormsView.classList.add('hidden');
        }
        loginView.classList.add('hidden');
        modeSelectView.classList.add('active');
        if (assignedContinueBtn) {
            assignedContinueBtn.onclick = () => navigateTo(arm, { episode: getPortalEpisode() });
        }
        if (options.showStatus) {
            modeStatus.textContent = options.showStatus;
        } else {
            modeStatus.textContent = '';
        }
        const lang = localStorage.getItem('portalLang') || 'en';
        if (typeof portalSwitchLang === 'function') {
            portalSwitchLang(lang);
        }
    }

    function resolveLoginArm(data) {
        const serverArm = data && data.study_arm;
        const pendingArm = localStorage.getItem(STORAGE_STUDY_ARM);
        return serverArm || pendingArm || null;
    }

    function showLoginView() {
        hideAllMainSections();
        hideCodeInUseContinue();
        if (studyCodeInstructions) {
            studyCodeInstructions.classList.add('hidden');
        }
        loginView.classList.remove('hidden');
        modeSelectView.classList.remove('active');
        clearMessages();
        const lang = localStorage.getItem('portalLang') || 'en';
        loginStatus.textContent =
            (typeof PORTAL_TRANSLATIONS !== 'undefined' && PORTAL_TRANSLATIONS[lang]?.sessionClearedHint) ||
            'Session cleared. Enter a new participant code.';
        if (typeof portalSwitchLang === 'function') {
            portalSwitchLang(lang);
        }
    }

    async function completeLoginFlow(data, normalizedCode, options = {}) {
        const token = data?.token;
        const participantCode = normalizeParticipantCode(data?.participant_code || normalizedCode);
        persistSession(token, participantCode);

        if (holdIfQuestionnaireReminderPending(participantCode, () => {
            completeLoginFlow(data, normalizedCode, options);
        })) {
            return true;
        }

        if (wantsPosttestFunnel()) {
            return resumePortalProgress({ ...options, navigate: false });
        }

        if (!isStudyFlowEnabled()) {
            const arm = resolveLoginArm(data);
            if (arm) {
                storeStudyArm(arm);
            }
            if (options.navigate !== false && arm) {
                navigateTo(arm, { episode: options.episode ?? getPortalEpisode() });
            }
            return true;
        }

        const serverArm = data && data.study_arm;
        if (serverArm) {
            storeStudyArm(serverArm);
            markCodeConfirmed(participantCode);
            const episode = options.episode ?? getPortalEpisode();
            if (options.navigate !== false || episode) {
                navigateTo(serverArm, { episode });
            } else if (isStudyFlowEnabled()) {
                showContinueView(participantCode, serverArm, {
                    showStatus:
                        t('sessionRestoredAssigned') ||
                        'Session restored. Continue to your assigned activity.'
                });
            }
            return true;
        }

        localStorage.removeItem(STORAGE_STUDY_ARM);
        return resumePortalProgress(options);
    }

    async function loginWithCode(rawCode, options = {}) {
        const normalizedCode = normalizeParticipantCode(rawCode);
        if (!normalizedCode) {
            if (loginError) {
                loginError.textContent = t('loginCodeMissing') || 'Please enter the participant code provided to you.';
            }
            return false;
        }
        if (!isAcceptablePortalCode(normalizedCode)) {
            if (loginError) {
                loginError.textContent = t('codeFormatError')
                    || 'Use two letters and four digits: the first letters of your name, the day of your birth, and the last two digits of your phone.';
            }
            hideCodeInUseContinue();
            return false;
        }

        clearMessages();
        if (!options.silent) {
            setLoading(true);
        }

        try {
            const sonaId = global.portalParams?.getStoredSonaId?.();
            const loginSource = options.loginSource
                || (sonaId && sonaId === normalizedCode ? 'sona' : 'manual');
            const { response, data } = await apiClient.postJson('/api/auth/login', {
                participant_code: normalizedCode,
                login_source: loginSource
            });

            if (!response.ok) {
                const detail =
                    (data && (data.detail || data.error || data.message)) ||
                    'Login failed. Please check your code.';
                if (loginError) {
                    loginError.textContent = detail;
                }
                return false;
            }

            return completeLoginFlow(data, normalizedCode, { ...options, loginSource });
        } catch (error) {
            console.error('[Portal] Login failed:', error);
            if (loginError) {
                loginError.textContent =
                    t('loginNetworkError') ||
                    'Could not reach the server. Please check your connection or try again later.';
            }
            return false;
        } finally {
            if (!options.silent) {
                setLoading(false);
            }
        }
    }

    async function tryAutoLoginFromSona(options = {}) {
        const sonaId = global.portalParams?.getStoredSonaId?.();
        if (!sonaId) {
            return false;
        }
        return loginWithCode(sonaId, { ...options, loginSource: 'sona' });
    }

    async function handleLogin() {
        const rawCode = participantInput.value.trim();
        if (!rawCode) {
            loginError.textContent = t('loginCodeMissing') || 'Please enter the participant code provided to you.';
            return;
        }

        await loginWithCode(rawCode);
    }

    async function tryRestoreSession() {
        const stored = getStoredSession();
        if (!stored) {
            return false;
        }

        const sonaId = global.portalParams?.getStoredSonaId?.();
        if (sonaId && normalizeParticipantCode(stored.code) !== sonaId) {
            clearStoredSession();
            try {
                sessionStorage.removeItem(TAB_CODE_CONFIRMED_KEY);
            } catch (error) {
                // ignore
            }
            return false;
        }

        clearMessages();
        const lang = localStorage.getItem('portalLang') || 'en';
        loginStatus.textContent =
            (typeof PORTAL_TRANSLATIONS !== 'undefined' && PORTAL_TRANSLATIONS[lang]?.restoringSession) ||
            'Restoring your previous session…';

        try {
            const { response, data } = await apiClient.get('/api/auth/session', {
                token: stored.token
            });

            if (!response.ok) {
                throw new Error((data && (data.detail || data.error || data.message)) || 'Session invalid');
            }

            const participantCode = (data && data.participant_code) || stored.code;
            const studyArm = data && data.study_arm;

            persistSession(stored.token, participantCode);
            if (!studyArm) {
                localStorage.removeItem(STORAGE_STUDY_ARM);
            }

            if (
                isStudyFlowEnabled()
                && !isCodeConfirmed(participantCode)
                && !hasSonaId()
                && !isSonaParticipantCode(participantCode)
            ) {
                showLoginAfterConsent();
                return true;
            }

            if (hasSonaId() || isSonaParticipantCode(participantCode)) {
                markCodeConfirmed(participantCode);
            }

            if (holdIfQuestionnaireReminderPending(participantCode, () => {
                tryRestoreSession();
            })) {
                return true;
            }

            if (wantsPosttestFunnel()) {
                return resumePortalProgress({
                    navigate: false,
                    showContinueView: false
                });
            }

            if (studyArm) {
                storeStudyArm(studyArm);
                const episode = getPortalEpisode();
                if (episode) {
                    navigateTo(studyArm, { episode });
                    return true;
                }
                showContinueView(participantCode, studyArm, {
                    showStatus:
                        t('sessionRestoredAssigned') ||
                        'Session restored. Continue to your assigned activity.'
                });
                return true;
            }

            if (isStudyFlowEnabled()) {
                return resumePortalProgress({
                    navigate: false,
                    showContinueView: false
                });
            }

            showLoginView();
            return false;
        } catch (error) {
            console.warn('[Portal] Stored session is no longer valid:', error);
            clearStoredSession();
            loginStatus.textContent =
                (typeof PORTAL_TRANSLATIONS !== 'undefined' && PORTAL_TRANSLATIONS[lang]?.sessionExpired) ||
                'Your previous session expired. Please enter your participant code again.';
            return false;
        }
    }

    function buildHandoffDestination(destination, options = {}) {
        const token = localStorage.getItem('sessionToken');
        const participantCode = localStorage.getItem('participantCode');
        if (!token || !participantCode) {
            return destination;
        }
        const handoffOptions = {
            episode: options.episode ?? getPortalEpisode()
        };
        if (global.authHandoff && typeof global.authHandoff.buildHandoffUrl === 'function') {
            return global.authHandoff.buildHandoffUrl(destination, token, participantCode, handoffOptions);
        }
        try {
            const url = new URL(destination, global.location.href);
            url.searchParams.set('session_token', token);
            url.searchParams.set('participant_code', normalizeParticipantCode(participantCode));
            if (handoffOptions.episode) {
                url.searchParams.set('episode', String(handoffOptions.episode));
            }
            return url.toString();
        } catch (error) {
            console.warn('[Portal] Could not append session handoff params:', error);
            return destination;
        }
    }

    function navigateTo(mode, options = {}) {
        const reminderCode = normalizeParticipantCode(localStorage.getItem('participantCode'));
        if (holdIfQuestionnaireReminderPending(reminderCode, () => {
            navigateTo(mode, options);
        })) {
            return;
        }
        const destination = resolveDestination(mode);
        if (!destination) {
            modeStatus.textContent = `Destination for ${mode} mode is not configured.`;
            return;
        }
        window.location.assign(buildHandoffDestination(destination, options));
    }

    function closeExpandable(toggle, expandable) {
        if (!expandable) return;
        expandable.classList.remove('is-open');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }

    function setupConsentToggles() {
        function handleToggle(toggle, expandable) {
            const expanded = toggle.getAttribute('aria-expanded') === 'true';
            expandable.classList.toggle('is-open', !expanded);
            toggle.setAttribute('aria-expanded', !expanded);
            if (!expanded) {
                requestAnimationFrame(() => {
                    toggle.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
            }
        }
        consentBlocks.forEach((block) => {
            if (block.toggle && block.expandable) {
                block.toggle.addEventListener('click', () => handleToggle(block.toggle, block.expandable));
            }
            block.expandable?.querySelector('.consent-close')?.addEventListener('click', () => {
                closeExpandable(block.toggle, block.expandable);
            });
        });
    }

    function setupConsentCheckboxes() {
        consentBlocks.forEach((block) => {
            if (!block.checkbox) {
                return;
            }
            block.checkbox.addEventListener('change', () => {
                updateConsentToggleAccepted(block.toggle, block.checkbox);
                updateConsentContinueButton();
                if (block.checkbox.checked) {
                    closeExpandable(block.toggle, block.expandable);
                }
            });
        });
    }

    function handleConsentContinue() {
        setConsentGiven();
        hideConsentOnly();
        if (isStudyFlowEnabled()) {
            if (hasSonaId()) {
                tryAutoLoginFromSona({ navigate: false }).then((ok) => {
                    if (!ok) {
                        showLoginAfterConsent();
                    }
                });
            } else {
                showLoginAfterConsent();
            }
        } else {
            showLoginDev();
            if (participantInput) {
                participantInput.focus();
            }
        }
    }

    if (questionnaireReminderDoneBtn) {
        questionnaireReminderDoneBtn.addEventListener('click', handleQuestionnaireReminderDone);
    }

    if (codeInUseContinueButton) {
        codeInUseContinueButton.addEventListener('click', () => {
            const code = normalizeParticipantCode(localStorage.getItem('participantCode'));
            markCodeConfirmed(code);
            hideCodeInUseContinue();
            resumePortalProgress({ acknowledgeExisting: true, loginSource: 'manual' });
        });
    }

    loginButton.addEventListener('click', handleLogin);

    if (consentContinueButton) {
        consentContinueButton.addEventListener('click', handleConsentContinue);
    }
    setupConsentToggles();
    setupConsentCheckboxes();
    loadConsentBodies(getPortalLang());

    if (surveyForm) {
        surveyForm.addEventListener('submit', handleSurveySubmit);
    }

    if (finalFormsInterviewEmailForm) {
        finalFormsInterviewEmailForm.addEventListener('submit', handleInterviewEmailSubmit);
    }

    if (mearaKnowBtn) {
        mearaKnowBtn.addEventListener('click', () => handleMearaAnswer(true));
    }
    if (mearaDontKnowBtn) {
        mearaDontKnowBtn.addEventListener('click', () => handleMearaAnswer(false));
    }

    participantInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            handleLogin();
        }
    });

    switchCodeButton.addEventListener('click', () => {
        clearStoredSession();
        clearStudyProgress();
        try {
            sessionStorage.removeItem(TAB_CODE_CONFIRMED_KEY);
        } catch (error) {
            // ignore
        }
        if (global.portalParams?.clearStoredSonaId) {
            global.portalParams.clearStoredSonaId();
        }
        if (isStudyFlowEnabled()) {
            clearConsentGiven();
            showConsentView();
        } else {
            showLoginView();
            if (participantInput) {
                participantInput.focus();
            }
        }
    });

    document.addEventListener('DOMContentLoaded', () => {
        if (global.authHandoff && typeof global.authHandoff.consumeHandoffFromLocation === 'function') {
            global.authHandoff.consumeHandoffFromLocation();
        }
        if (global.portalParams?.consumePortalParamsFromLocation) {
            global.portalParams.consumePortalParamsFromLocation();
        }
        consumePosttestPhaseFromLocation();
        consumeTestReminderReset();

        const lang = localStorage.getItem('portalLang') || 'en';
        if (typeof portalSwitchLang === 'function') {
            portalSwitchLang(lang);
        }
        if (wantsReminderPreview()) {
            showQuestionnaireReminderView();
            return;
        }
        if (hasConsentGiven()) {
            hideConsentOnly();
            if (!isStudyFlowEnabled()) {
                showLoginDev();
                tryRestoreSession().then(async (restored) => {
                    if (restored) {
                        return;
                    }
                    if (hasSonaId()) {
                        const ok = await tryAutoLoginFromSona();
                        if (ok) {
                            return;
                        }
                    }
                    if (participantInput) {
                        participantInput.focus();
                    }
                });
            } else {
                tryRestoreSession().then(async (restored) => {
                    if (restored) {
                        return;
                    }
                    if (hasSonaId()) {
                        const ok = await tryAutoLoginFromSona({ navigate: false });
                        if (ok) {
                            return;
                        }
                    }
                    clearMessages();
                    showLoginAfterConsent();
                });
            }
        }
    });
})(window);
