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
  Photos: "الصور",
  "Voir toutes les photos": "عرض جميع الصور",
  Contact: "اتصل بنا",
  "S'inscrire": "التسجيل",
  "Savoir • Éveil • Coran": "القرآن • التمهيدي • الدعم المدرسي",
  "Coran • Préscolaire • Soutien scolaire":
    "القرآن • التمهيدي • الدعم المدرسي",
  "École privée • Soutien scolaire, éveil dès 4 ans & Coran":
    "مدرسة خاصة • تعلم القرآن والتمهيدي والدعم المدرسي",
  "École privée • Apprentissage du Coran, préscolaire & soutien scolaire":
    "مدرسة خاصة • تعلم القرآن والتمهيدي والدعم المدرسي",
  "Grandir et réussir ensemble avec": "لننمو وننجح معًا مع",
  Basma: "بصمة",
  "Un espace éducatif bienveillant et structuré dédié aux cours de soutien, à l'éveil des plus jeunes dès l'âge de 4 ans et à l'apprentissage du Coran, avec un suivi attentif de chaque enfant.":
    "فضاء تربوي داعم يضع تعلم القرآن في المقام الأول، يليه التمهيدي من سن الرابعة ثم الدعم المدرسي، مع متابعة دقيقة لكل طفل.",
  "Un cadre éducatif bienveillant où l'apprentissage du Coran est au cœur du projet, suivi du préscolaire dès 4 ans et du soutien scolaire.":
    "بيئة تربوية داعمة تضع تعلم القرآن في صميم رسالتها، يليه التعليم التمهيدي من سن الرابعة ثم الدعم المدرسي.",
  "Nos programmes": "برامجنا",
  "La vie à l'école": "الحياة في المدرسة",
  "Nos activités en images": "أنشطتنا بالصور",
  "Découvrez quelques moments de la vie de nos élèves.":
    "اكتشفوا بعض لحظات الحياة المدرسية لطلابنا.",
  "La galerie de photos est momentanément indisponible.":
    "معرض الصور غير متاح مؤقتًا.",
  "Photos des activités": "صور الأنشطة المدرسية",
  "Gestion des programmes": "إدارة البرامج",
  "Créez, modifiez ou retirez les programmes affichés sur le site.":
    "أنشئوا البرامج المعروضة على الموقع أو عدّلوها أو احذفوها.",
  "+ Nouveau programme": "+ برنامج جديد",
  "Modifier le programme": "تعديل البرنامج",
  "Créer un programme": "إنشاء برنامج",
  Titre: "العنوان",
  "Identifiant (slug)": "المعرّف (slug)",
  "Utilisez des minuscules, chiffres et tirets.":
    "استخدموا الأحرف الصغيرة والأرقام والشرطات فقط.",
  Catégorie: "الفئة",
  "Tranche d'âge": "الفئة العمرية",
  "Tarif mensuel (DA)": "الرسوم الشهرية (دج)",
  Description: "الوصف",
  "Points forts (un par ligne)": "المميزات (ميزة واحدة في كل سطر)",
  "Programme actif et visible sur le site": "برنامج نشط ومرئي على الموقع",
  Enregistrer: "حفظ",
  "Aucun programme. Créez votre premier programme.":
    "لا توجد برامج. أنشئوا أول برنامج.",
  Inactif: "غير نشط",
  Modifier: "تعديل",
  "Suppression...": "جارٍ الحذف...",
  "Le programme a été modifié.": "تم تعديل البرنامج.",
  "Le programme a été créé.": "تم إنشاء البرنامج.",
  "Le programme a été supprimé.": "تم حذف البرنامج.",
  "Ajoutez des photos des activités de l'école. Elles apparaîtront sur la page d'accueil.":
    "أضيفوا صورًا لأنشطة المدرسة لتظهر على الصفحة الرئيسية.",
  "Légende de la photo": "وصف الصورة",
  "Ex. Atelier de lecture": "مثال: ورشة القراءة",
  "Photo (JPEG, PNG ou WebP, 4 Mo maximum)":
    "الصورة (JPEG أو PNG أو WebP، بحد أقصى 4 ميغابايت)",
  "Aperçu de la photo sélectionnée": "معاينة الصورة المحددة",
  "Aperçu de la photo": "معاينة الصورة",
  "Ajout...": "جارٍ الإضافة...",
  "Ajouter la photo": "إضافة الصورة",
  "Photos publiées": "الصور المنشورة",
  "Aucune photo n'a encore été ajoutée.": "لم تتم إضافة أي صور بعد.",
  "Impossible de charger les photos.": "تعذر تحميل الصور.",
  "Choisissez une image au format JPEG, PNG ou WebP.":
    "اختاروا صورة بصيغة JPEG أو PNG أو WebP.",
  "La photo doit faire 4 Mo maximum.": "يجب ألا يتجاوز حجم الصورة 4 ميغابايت.",
  "Impossible de lire la photo sélectionnée.":
    "تعذرت قراءة الصورة المحددة.",
  "Impossible de lire la photo.": "تعذرت قراءة الصورة.",
  "Sélectionnez une photo avant de l'ajouter.":
    "اختاروا صورة قبل إضافتها.",
  "Impossible d'ajouter la photo.": "تعذرت إضافة الصورة.",
  "Erreur lors de l'ajout de la photo.": "حدث خطأ أثناء إضافة الصورة.",
  "La photo a été ajoutée à la galerie.": "تمت إضافة الصورة إلى المعرض.",
  "La photo a été supprimée.": "تم حذف الصورة.",
  "Supprimer ce programme ?": "هل تريدون حذف هذا البرنامج؟",
  "Supprimer cette photo ?": "هل تريدون حذف هذه الصورة؟",
  "A program with this slug already exists.":
    "يوجد برنامج بهذا المعرّف بالفعل.",
  "Invalid program ID.": "معرّف البرنامج غير صالح.",
  "Program not found.": "البرنامج غير موجود.",
  "Invalid photo ID.": "معرّف الصورة غير صالح.",
  "Photo not found.": "الصورة غير موجودة.",
  "Invalid image data.": "بيانات الصورة غير صالحة.",
  "The image must be a valid JPEG, PNG, or WebP file under 4 MB.":
    "يجب أن تكون الصورة بصيغة JPEG أو PNG أو WebP وألا يتجاوز حجمها 4 ميغابايت.",
  "Cours de soutien": "دروس الدعم",
  "Préscolaire • dès 4 ans": "التمهيدي • ابتداءً من 4 سنوات",
  "Remise à niveau, devoirs et préparation aux examens en petits groupes.":
    "مراجعة الدروس والواجبات والتحضير للامتحانات ضمن مجموعات صغيرة.",
  "Dès 4 ans": "ابتداءً من 4 سنوات",
  "Éveil, douceur et premières bases dans un cadre adapté aux tout-petits.":
    "تنمية المهارات والتعلم الأول في بيئة مناسبة للصغار.",
  "Apprentissage du Coran": "تعلم القرآن",
  "À l'honneur": "في الصدارة",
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
    "تواصلوا مع فريق بصمة للاستفسار عن تعلم القرآن أولًا، ثم التمهيدي من سن الرابعة ودروس الدعم المدرسي.",
  "Contactez l'équipe de Basma pour le Coran en priorité, le préscolaire dès 4 ans et les cours de soutien scolaire.":
    "تواصلوا مع فريق بصمة للاستفسار عن تعلم القرآن أولًا، ثم التعليم التمهيدي من سن الرابعة ودروس الدعم المدرسي.",
  "S'inscrire / Contacter": "التسجيل / اتصل بنا",
  Inscription: "التسجيل",
  "École privée de soutien scolaire, éveil dès 4 ans et apprentissage du Coran.":
    "مدرسة خاصة تضع تعلم القرآن في المقام الأول، يليه التمهيدي ثم الدعم المدرسي.",
  "École privée mettant à l'honneur l'apprentissage du Coran, le préscolaire et le soutien scolaire.":
    "مدرسة خاصة تضع تعلم القرآن في الصدارة، يليه التعليم التمهيدي ثم الدعم المدرسي.",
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
    "فريقنا في خدمتكم للاستفسار عن تعلم القرآن أولًا، ثم التمهيدي من سن الرابعة ودروس الدعم المدرسي.",
  "Notre équipe vous accueille pour le Coran en priorité, le préscolaire dès 4 ans et les cours de soutien scolaire.":
    "فريقنا في خدمتكم للاستفسار عن تعلم القرآن أولًا، ثم التعليم التمهيدي من سن الرابعة ودروس الدعم المدرسي.",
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
  "Changer la langue en français": "تغيير اللغة إلى الفرنسية",
  "Switch language to Arabic": "التبديل إلى اللغة العربية",
  "Changer la langue en arabe": "تغيير اللغة إلى العربية",
  "Activer le mode clair": "تفعيل الوضع الفاتح",
  "Activer le mode sombre": "تفعيل الوضع الداكن",
  "Fermer le menu": "إغلاق القائمة",
  "Ouvrir le menu": "فتح القائمة",
  "Horaires": "المواعيد",
  "Espace de gestion •": "لوحة الإدارة •",
  Administrateur: "المسؤول",
  Administration: "الإدارة",
  "Tableau de bord": "لوحة التحكم",
  "Pré-inscriptions": "طلبات التسجيل",
  "Élèves inscrits": "الطلاب المسجلون",
  Messages: "الرسائل",
  "Voir le site public": "العودة إلى الموقع",
  "Se déconnecter": "تسجيل الخروج",
  "Déconnexion...": "جارٍ تسجيل الخروج...",
  "Menu ☰": "القائمة ☰",
  "Changer de langue": "تغيير اللغة",
  "Connexion en cours...": "جارٍ تسجيل الدخول...",
  "Se connecter": "تسجيل الدخول",
  "Administration Basma": "إدارة بصمة",
  "Accès réservé à la direction de l'école": "الدخول مخصص لإدارة المدرسة",
  "Adresse email": "البريد الإلكتروني",
  "Mot de passe": "كلمة المرور",
  Masquer: "إخفاء",
  Afficher: "إظهار",
  "Retour au site public": "العودة إلى الموقع",
  Chargement: "جارٍ التحميل...",
  "Email ou mot de passe incorrect.": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  "Impossible de contacter le serveur. Réessayez.":
    "تعذر الاتصال بالخادم. حاولوا مرة أخرى.",
  "Authentication required.": "يرجى تسجيل الدخول للمتابعة.",
  "Invalid or expired session.": "انتهت صلاحية الجلسة. يرجى تسجيل الدخول مجددًا.",
  "Admin access required.": "يتطلب هذا الإجراء صلاحية المسؤول.",
  "Suivi des pré-inscriptions et des élèves de l'école Basma.":
    "متابعة طلبات التسجيل والطلاب في مدرسة بصمة.",
  Actualiser: "تحديث",
  "Voir tout": "عرض الكل",
  "Fermer la notification": "إغلاق الإشعار",
  "Dernières demandes d'inscription": "أحدث طلبات التسجيل",
  "Gérer toutes les inscriptions →": "إدارة جميع طلبات التسجيل ←",
  "Demandes en attente": "طلبات قيد الانتظار",
  "À rappeler rapidement": "ينبغي معاودة الاتصال قريبًا",
  "Élèves validés": "الطلاب المقبولون",
  "Inscriptions confirmées": "طلبات تسجيل مؤكدة",
  "Programme Coran": "برنامج القرآن",
  "Demandes enregistrées": "طلبات مسجلة",
  "Éveil dès 4 ans": "تنمية المهارات من سن 4 سنوات",
  "Tout-petits inscrits": "الأطفال الصغار المسجلون",
  Actif: "نشط",
  "Traitez les demandes reçues via le formulaire d'inscription et suivez l'avancement des rappels parents.":
    "عالجوا الطلبات الواردة عبر نموذج التسجيل وتابعوا التواصل مع أولياء الأمور.",
  "Impossible de charger les pré-inscriptions.":
    "تعذر تحميل طلبات التسجيل.",
  "Impossible de mettre à jour le statut.":
    "تعذر تحديث الحالة.",
  "Erreur lors de la mise à jour du statut.":
    "حدث خطأ أثناء تحديث الحالة.",
  "Statut de": "حالة",
  "Messages de contact": "رسائل التواصل",
  "Questions reçues depuis le formulaire de contact du site.":
    "الاستفسارات الواردة من نموذج التواصل على الموقع.",
  "Tout marquer comme lu": "تحديد الكل كمقروء",
  "Rechercher un expéditeur, numéro ou mot-clé...":
    "ابحثوا عن مرسل أو رقم هاتف أو كلمة...",
  "Tous": "الكل",
  "Non lus": "غير مقروءة",
  "Lus": "مقروءة",
  "Aucun message dans cette catégorie.": "لا توجد رسائل في هذه الفئة.",
  "Non lu": "غير مقروء",
  Lu: "مقروء",
  "Sujet :": "الموضوع:",
  "Reçu le": "تاريخ الاستلام",
  "Appeler :": "اتصال:",
  "Marquer comme non lu": "تحديد كغير مقروء",
  "Marquer comme lu": "تحديد كمقروء",
  "Supprimer le message": "حذف الرسالة",
  "Sélectionnez un message à gauche pour le consulter.":
    "اختاروا رسالة من القائمة لعرضها.",
  "Impossible de charger les messages.": "تعذر تحميل الرسائل.",
  "Mise à jour impossible.": "تعذر التحديث.",
  "Erreur lors de la mise à jour.": "حدث خطأ أثناء التحديث.",
  "Suppression impossible.": "تعذر الحذف.",
  "Erreur lors de la suppression.": "حدث خطأ أثناء الحذف.",
  "Action impossible.": "تعذر تنفيذ الإجراء.",
  "Impossible de tout marquer comme lu.":
    "تعذر تحديد جميع الرسائل كمقروءة.",
  "Élèves inscrits & paiements mensuels": "الطلاب المسجلون والرسوم الشهرية",
  "Ajoutez un élève sur place, suivez les groupes et mettez à jour les mensualités.":
    "أضيفوا طالبًا جديدًا، وتابعوا المجموعات والرسوم الشهرية.",
  "Mois de suivi des paiements": "شهر متابعة الرسوم",
  "Fermer le formulaire": "إغلاق النموذج",
  "+ Ajouter un élève": "+ إضافة طالب",
  "Nouvel élève (inscription sur place)": "طالب جديد (تسجيل حضوري)",
  "Ajout manuel": "إضافة يدوية",
  "Nom et prénom *": "الاسم الكامل *",
  "Ex : Salim Haddad": "مثال: سليم حداد",
  "Sexe *": "الجنس *",
  "Âge (ans) *": "العمر (بالسنوات) *",
  "Ex : 9": "مثال: 9",
  "Téléphone parent *": "هاتف ولي الأمر *",
  "Programme *": "البرنامج *",
  "Groupe / Créneau": "المجموعة / الموعد",
  "Ex : Sam & Mar • 15h00": "مثال: السبت والثلاثاء • 15:00",
  "Mensualité (DA)": "الرسوم الشهرية (دج)",
  "Mensualité du mois déjà réglée": "تم دفع رسوم هذا الشهر",
  Annuler: "إلغاء",
  "Enregistrement...": "جارٍ الحفظ...",
  "Enregistrer l'élève": "حفظ الطالب",
  élèves: "طلاب",
  "à jour de paiement": "سددوا الرسوم",
  "Montant encaissé": "المبلغ المحصل",
  "Paiements marqués comme payés": "الرسوم المسددة",
  "Reste à encaisser": "المبلغ المتبقي",
  "élève(s) en attente": "طالب بانتظار الدفع",
  "Rechercher un élève ou un téléphone...":
    "ابحثوا عن طالب أو رقم هاتف...",
  "Tous les programmes": "جميع البرامج",
  "Tous les paiements": "جميع المدفوعات",
  Payé: "مدفوع",
  "Programme & créneau": "البرنامج والموعد",
  Mensualité: "الرسوم الشهرية",
  Statut: "الحالة",
  Paiement: "الدفع",
  "Chargement des élèves...": "جارٍ تحميل الطلاب...",
  "Aucun élève trouvé avec ces filtres.": "لا يوجد طلاب بهذه التصفية.",
  "Marquer en attente": "تحديد كغير مدفوع",
  "Marquer payé": "تحديد كمدفوع",
  Supprimer: "حذف",
  "À définir": "يُحدد لاحقًا",
  "TBD": "يُحدد لاحقًا",
  "Veuillez sélectionner un programme.": "يرجى اختيار برنامج.",
  "Impossible de charger les élèves.": "تعذر تحميل الطلاب.",
  "Erreur lors de l'ajout de l'élève.": "حدث خطأ أثناء إضافة الطالب.",
  "Impossible d'enregistrer l'élève.": "تعذر حفظ الطالب.",
  "Mise à jour du paiement impossible.": "تعذر تحديث حالة الدفع.",
  "Erreur lors de la mise à jour du paiement.":
    "حدث خطأ أثناء تحديث حالة الدفع.",
  "Erreur lors de la suppression de l'élève.":
    "حدث خطأ أثناء حذف الطالب.",
  "Rechercher un élève, téléphone ou programme...":
    "ابحثوا عن طالب أو هاتف أو برنامج...",
  "Tous les statuts": "جميع الحالات",
  "En attente": "قيد الانتظار",
  Contacté: "تم التواصل",
  Validé: "مقبول",
  Annulé: "ملغى",
  "Aucune pré-inscription trouvée.": "لا توجد طلبات تسجيل.",
  "Âge / Sexe": "العمر / الجنس",
  Élève: "الطالب",
  Programme: "البرنامج",
  Date: "التاريخ",
  Action: "الإجراء",
  ans: "سنوات",
  Inconnu: "غير معروف",
  DA: "دج",
  "Aucun programme": "لا يوجد برنامج",
  "non lu": "غير مقروء",
  "non lus": "غير مقروءة",
  "non lue": "غير مقروءة",
  "Chargement...": "جارٍ التحميل...",
  "Tous les niveaux": "جميع المستويات",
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

const DEFAULT_PREFERENCES = "ar|light";

function getPreferencesSnapshot() {
  const saved = window.localStorage.getItem("basma-preferences");
  if (saved) return saved;

  const theme = window.localStorage.getItem("basma-theme");
  return `ar|${theme === "dark" ? "dark" : "light"}`;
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
        const approval = text.match(
          /^Inscription de (.+?)(?: \((.+)\))? marquée comme validée\.$/,
        );
        if (approval) {
          return `تم اعتماد تسجيل ${approval[1]}${approval[2] ? ` في برنامج ${approval[2]}` : ""}.`;
        }
        const addedStudent = text.match(
          /^Inscription validée et élève \((.+)\) ajouté dans \/admin\/eleves\.$/,
        );
        if (addedStudent) {
          return `تم قبول تسجيل ${addedStudent[1]} وإضافة الطالب إلى قائمة الطلاب.`;
        }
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
