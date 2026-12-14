"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";

type Language = "fr" | "ar";
type Theme = "light" | "dark";

const arabicTranslations: Record<string, string> = {
  Accueil: "الرئيسية",
  Programmes: "البرامج",
  Contact: "اتصل بنا",
  "S'inscrire": "التسجيل",
  "Savoir • Éveil • Coran": "العلم • تنمية المهارات • القرآن",
  "École privée • Soutien scolaire, éveil dès 4 ans & Coran":
    "مدرسة خاصة • دعم دراسي، تنمية المهارات من 4 سنوات والقرآن",
  "Grandir et réussir ensemble avec": "لننمو وننجح معًا مع",
  Basma: "بصمة",
  "Un espace éducatif bienveillant et structuré dédié aux cours de soutien, à l'éveil des plus jeunes dès l'âge de 4 ans et à l'apprentissage du Coran, avec un suivi attentif de chaque enfant.":
    "فضاء تربوي داعم ومنظم للدروس الخصوصية وتنمية مهارات الأطفال ابتداءً من سن الرابعة وتعلم القرآن، مع متابعة دقيقة لكل طفل.",
  "Nos programmes": "برامجنا",
  "Cours de soutien": "دروس الدعم",
  "Remise à niveau, devoirs et préparation aux examens en petits groupes.":
    "مراجعة الدروس والواجبات والتحضير للامتحانات ضمن مجموعات صغيرة.",
  "Dès 4 ans": "ابتداءً من 4 سنوات",
  "Éveil, douceur et premières bases dans un cadre adapté aux tout-petits.":
    "تنمية المهارات والتعلم الأول في بيئة مناسبة للصغار.",
  "Apprentissage du Coran": "تعلم القرآن",
  "Mémorisation, récitation et valeurs spirituelles à un rythme adapté.":
    "الحفظ والتلاوة والقيم الروحية وفق وتيرة مناسبة.",
  "Un cadre rassurant pour les enfants et les parents":
    "بيئة مطمئنة للأطفال وأولياء الأمور",
  "Groupes à effectif maîtrisé • Écoute et régularité":
    "مجموعات صغيرة • اهتمام ومتابعة مستمرة",
  "Accueil & orientation des parents": "استقبال أولياء الأمور وإرشادهم",
  "Renseignez-vous sur les horaires et places disponibles":
    "استفسروا عن المواعيد والأماكن المتاحة",
  Infos: "معلومات",
  "Trois espaces pensés pour chaque étape":
    "ثلاثة مسارات تناسب كل مرحلة",
  "Chez Basma, chaque parcours est adapté à l'âge et aux besoins de l'enfant dans une école privée à taille humaine.":
    "في بصمة، يتناسب كل مسار مع عمر الطفل واحتياجاته في مدرسة خاصة تهتم بكل طالب.",
  "Petits groupes": "مجموعات صغيرة",
  "Plus d'attention et d'écoute pour chaque élève.":
    "اهتمام وإصغاء أكبر لكل طالب.",
  "Suivi attentif": "متابعة دقيقة",
  "Un cadre structuré qui aide l'enfant à progresser.":
    "بيئة منظمة تساعد الطفل على التقدم.",
  "Esprit bienveillant": "بيئة داعمة",
  "Confiance en soi encouragée à chaque séance.":
    "تعزيز الثقة بالنفس في كل حصة.",
  "Proximité parents": "التواصل مع الأولياء",
  "Des échanges simples sur l'avancement et les horaires.":
    "تواصل مستمر حول التقدم والمواعيد.",
  "Vous souhaitez inscrire votre enfant ou connaître les horaires ?":
    "هل ترغبون في تسجيل طفلكم أو معرفة المواعيد؟",
  "Contactez l'équipe de Basma pour vérifier les places disponibles en soutien scolaire, dès 4 ans ou pour l'apprentissage du Coran.":
    "تواصلوا مع فريق بصمة للاستفسار عن الأماكن المتاحة للدعم الدراسي أو تنمية المهارات من سن الرابعة أو تعلم القرآن.",
  "S'inscrire / Contacter": "التسجيل / اتصل بنا",
  Inscription: "التسجيل",
  "École privée de soutien scolaire, éveil dès 4 ans et apprentissage du Coran.":
    "مدرسة خاصة للدعم الدراسي وتنمية المهارات من سن الرابعة وتعلم القرآن.",
  "Tous droits réservés.": "جميع الحقوق محفوظة.",
  "Catalogue des formations": "دليل البرامج التعليمية",
  "Nos Programmes Éducatifs": "برامجنا التعليمية",
  "Des parcours structurés et adaptés à chaque âge pour accompagner la réussite scolaire et l'épanouissement de chaque élève.":
    "مسارات منظمة تناسب كل الأعمار لدعم النجاح الدراسي وتنمية قدرات كل طالب.",
  "Impossible de charger les programmes.": "تعذر تحميل البرامج.",
  Réessayer: "إعادة المحاولة",
  "Aucun programme disponible pour le moment.":
    "لا توجد برامج متاحة حاليًا.",
  "Aucune description disponible.": "لا يوجد وصف متاح.",
  "mois": "شهريًا",
  "Public :": "الفئة العمرية:",
  "Horaires :": "المواعيد:",
  "S'inscrire à ce programme": "التسجيل في هذا البرنامج",
  "Besoin de conseils pour choisir un programme ?":
    "هل تحتاجون إلى مساعدة في اختيار البرنامج؟",
  "Notre équipe pédagogique vous oriente vers le groupe et le créneau les plus adaptés au niveau de votre enfant.":
    "يرشدكم فريقنا التربوي إلى المجموعة والموعد الأنسب لمستوى طفلكم.",
  "Pré-inscription en ligne": "التسجيل المسبق عبر الإنترنت",
  "Nous contacter": "اتصلوا بنا",
  "Retour à l'accueil": "العودة إلى الرئيسية",
  "Contact & Accès • Basma": "التواصل والموقع • بصمة",
  "Venez nous rencontrer ou posez vos questions":
    "زورونا أو أرسلوا استفساراتكم",
  "Notre équipe vous accueille pour vous renseigner sur les cours de soutien, l'éveil dès 4 ans et l'apprentissage du Coran.":
    "فريقنا في خدمتكم للإجابة عن استفساراتكم حول دروس الدعم وتنمية المهارات من سن الرابعة وتعلم القرآن.",
  Téléphone: "الهاتف",
  "Horaires d'accueil": "ساعات الاستقبال",
  "Sam – Jeu : 08h30 – 18h00": "السبت – الخميس: 08:30 – 18:00",
  "Envoyer un message": "إرسال رسالة",
  "Une question sur les tarifs, les niveaux ou les créneaux ?":
    "هل لديكم استفسار عن الأسعار أو المستويات أو المواعيد؟",
  "Demande de contact": "طلب تواصل",
  "Erreur lors de l'envoi du message.": "حدث خطأ أثناء إرسال الرسالة.",
  "Impossible de joindre le serveur.": "تعذر الاتصال بالخادم.",
  "Localisation de l'école Basma sur Google Maps":
    "موقع مدرسة بصمة على خرائط Google",
  "Message envoyé avec succès !": "تم إرسال الرسالة بنجاح!",
  "Merci": "شكرًا",
  "pour votre message": "على رسالتكم",
  "nous vous répondrons rapidement par téléphone.":
    "سنرد عليكم قريبًا عبر الهاتف.",
  "Envoyer un autre message": "إرسال رسالة أخرى",
  "Nom du parent ou élève *": "اسم ولي الأمر أو الطالب *",
  "Votre nom": "اسمكم",
  "Votre message *": "رسالتكم *",
  "Précisez votre demande (niveau scolaire, âge de l'enfant, horaires souhaités...)":
    "يرجى توضيح طلبكم (المستوى الدراسي، عمر الطفل، المواعيد المطلوبة...)",
  "Envoi en cours...": "جارٍ الإرسال...",
  "Envoyer le message": "إرسال الرسالة",
  "École Privée Basma": "مدرسة بصمة الخاصة",
  "Adresse exacte de l'école (à personnaliser)":
    "العنوان الدقيق للمدرسة (يُرجى التخصيص)",
  "Adresse de l'école": "عنوان المدرسة",
  "Ouvrir dans Google Maps": "فتح في خرائط Google",
  "Pré-inscription • Basma": "التسجيل المسبق • بصمة",
  "Inscrire un élève": "تسجيل طالب",
  "Remplissez ce formulaire rapide. Notre équipe vous contactera pour confirmer les horaires et finaliser l'inscription.":
    "املأوا هذا النموذج المختصر. سيتواصل معكم فريقنا لتأكيد المواعيد وإتمام التسجيل.",
  "Demande d'inscription enregistrée": "تم تسجيل طلب التسجيل",
  "Merci ! Nous avons bien reçu la demande pour":
    "شكرًا! لقد استلمنا طلب التسجيل الخاص بـ",
  "Nous vous appellerons très prochainement au":
    "سنتصل بكم قريبًا على الرقم",
  "Inscrire un autre élève": "تسجيل طالب آخر",
  "Nom et prénom de l'élève": "الاسم الكامل للطالب",
  Sexe: "الجنس",
  Garçon: "ذكر",
  Fille: "أنثى",
  "Âge de l'élève (ans)": "عمر الطالب (بالسنوات)",
  "Numéro de téléphone (élève ou parent)":
    "رقم هاتف الطالب أو ولي الأمر",
  "Programme choisi": "البرنامج المختار",
  "Chargement des programmes...": "جارٍ تحميل البرامج...",
  "Sélectionnez un programme...": "اختاروا برنامجًا...",
  "Envoyer la demande d'inscription": "إرسال طلب التسجيل",
  "Veuillez remplir tous les champs obligatoires.":
    "يرجى ملء جميع الحقول المطلوبة.",
  "Impossible de charger la liste des programmes.":
    "تعذر تحميل قائمة البرامج.",
  "Erreur lors de l'envoi du formulaire.":
    "حدث خطأ أثناء إرسال النموذج.",
  "Impossible de joindre le serveur. Vérifiez votre connexion.":
    "تعذر الاتصال بالخادم. تحققوا من اتصالكم بالإنترنت.",
  "Chargement du formulaire...": "جارٍ تحميل النموذج...",
  "Ex : Yasmine Benali": "مثال: ياسمين بن علي",
  "Ex : 7": "مثال: 7",
  "Ex : 05 50 12 34 56": "مثال: 05 50 12 34 56",
  "Erreur de chargement": "حدث خطأ أثناء التحميل",
  "05 XX XX XX XX": "05 XX XX XX XX",
  "Demander des infos": "طلب معلومات",
  Primaire: "الابتدائي",
  CEM: "المتوسط",
  Lycée: "الثانوي",
  "Éveil & premiers apprentissages": "تنمية المهارات والتعلم الأول",
  "Primaire • CEM • Lycée": "الابتدائي • المتوسط • الثانوي",
  "Coran pour les garcons": "القرآن الكريم للفتيان",
  "tahfid le coran pour les garcons, a partit de 7 ans jusqu'a 14 ans":
    "تحفيظ القرآن للفتيان من سن 7 إلى 14 سنة",
  "Créneau : Samedi & Mardi • 14h00 - 16h00":
    "الموعد: السبت والثلاثاء • 14:00 - 16:00",
  "Mensualité : 1 400 DA": "الرسوم الشهرية: 1,400 دج",
  "Éducation Religieuse": "التربية الإسلامية",
  "6 – 18 ans": "6 – 18 سنة",
  "Samedi & Mardi • 14h00 - 16h00":
    "السبت والثلاثاء • 14:00 - 16:00",
  "Un accompagnement régulier pour consolider les acquis, comprendre ses leçons et aborder les contrôles et examens avec sérénité.":
    "مرافقة منتظمة لترسيخ المكتسبات وفهم الدروس والاستعداد للاختبارات والامتحانات بثقة.",
  "Explication claire des notions clés": "شرح واضح للمفاهيم الأساسية",
  "Aide aux devoirs et méthodologie": "المساعدة في الواجبات والمنهجية",
  "Groupes à effectif maîtrisé": "مجموعات صغيرة",
  "Un accueil doux et structuré pensé pour les tout-petits dès 4 ans afin de développer leur curiosité, leur langage et leur autonomie.":
    "استقبال لطيف ومنظم للأطفال ابتداءً من سن الرابعة لتنمية فضولهم ولغتهم واستقلاليتهم.",
  "Activités ludiques et motricité": "أنشطة ترفيهية وتنمية المهارات الحركية",
  "Premiers repères et socialisation": "اكتساب المهارات الأولى والتفاعل الاجتماعي",
  "Cadre chaleureux et rassurant": "بيئة دافئة ومطمئنة",
  "Un enseignement progressif et respectueux du rythme de chacun pour favoriser une mémorisation durable, une bonne récitation et de belles valeurs.":
    "تعليم تدريجي يراعي وتيرة كل طالب لتعزيز الحفظ المتقن والتلاوة السليمة والقيم النبيلة.",
  "Mémorisation et révision encadrées": "حفظ ومراجعة بإشراف",
  "Bases de lecture et prononciation": "أساسيات القراءة والنطق",
  "Éducation aux valeurs et au comportement": "تعزيز القيم والسلوك الحسن",
};

interface Preferences {
  language: Language;
  theme: Theme;
  isArabic: boolean;
  setLanguage: (language: Language) => void;
  toggleTheme: () => void;
  t: (text: string) => string;
}

const PreferencesContext = createContext<Preferences | null>(null);

const DEFAULT_PREFERENCES = "fr|light";

function getPreferencesSnapshot() {
  const saved = window.localStorage.getItem("basma-preferences");
  if (saved) return saved;

  const language = window.localStorage.getItem("basma-language");
  const theme = window.localStorage.getItem("basma-theme");
  return `${language === "ar" ? "ar" : "fr"}|${theme === "dark" ? "dark" : "light"}`;
}

function subscribeToPreferences(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("basma-preferences-change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("basma-preferences-change", onChange);
  };
}

function savePreferences(language: Language, theme: Theme) {
  window.localStorage.setItem("basma-preferences", `${language}|${theme}`);
  window.dispatchEvent(new Event("basma-preferences-change"));
}

export function SitePreferencesProvider({ children }: { children: ReactNode }) {
  const savedPreferences = useSyncExternalStore(
    subscribeToPreferences,
    getPreferencesSnapshot,
    () => DEFAULT_PREFERENCES,
  );
  const [savedLanguage, savedTheme] = savedPreferences.split("|");
  const language: Language = savedLanguage === "ar" ? "ar" : "fr";
  const theme: Theme = savedTheme === "dark" ? "dark" : "light";

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const value = useMemo(
    () => ({
      language,
      theme,
      isArabic: language === "ar",
      setLanguage: (nextLanguage: Language) =>
        savePreferences(nextLanguage, theme),
      toggleTheme: () =>
        savePreferences(language, theme === "light" ? "dark" : "light"),
      t: (text: string) => {
        if (language !== "ar") return text;
        if (arabicTranslations[text]) return arabicTranslations[text];
        if (text.startsWith("Mensualité : ")) {
          return `الرسوم الشهرية: ${text.slice(13).replace(/\sDA$/, " دج")}`;
        }
        return text;
      },
    }),
    [language, theme],
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function useSitePreferences() {
  const preferences = useContext(PreferencesContext);
  if (!preferences) {
    throw new Error(
      "useSitePreferences must be used within SitePreferencesProvider",
    );
  }
  return preferences;
}
