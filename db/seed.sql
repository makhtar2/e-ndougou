-- ═══════════════════════════════════════════════════════════
-- Données de départ (catalogue actuel du site)
-- ═══════════════════════════════════════════════════════════
insert into produits (nom, categorie, prix, unite, description, image, position) values
('Semences de piment', 'Semences', 2500, 'sachet de 10 g', 'Variété productive adaptée aux conditions locales, bonne tolérance à la chaleur.', '/produits/semences.svg', 1),
('Semences de gombo', 'Semences', 2000, 'sachet de 25 g', 'Gombo à cycle court pour des cueillettes rapprochées, bon rendement en hivernage.', '/produits/semences.svg', 2),
('Semences d''oignon', 'Semences', 12000, 'boîte de 100 g', 'Variété violette de conservation, adaptée à la contre-saison froide.', '/produits/semences.svg', 3),
('Semences de tomate', 'Semences', 3500, 'sachet de 5 g', 'Tomate ferme de plein champ, tolérante au flétrissement bactérien.', '/produits/semences.svg', 4),
('Plants de papayer', 'Plants fruitiers', 1500, 'plant en sachet', 'Plants vigoureux issus de semences sélectionnées, prêts à la plantation.', '/produits/plants.svg', 5),
('Plants de manguier greffé', 'Plants fruitiers', 3500, 'plant greffé', 'Manguier greffé (Kent ou Keitt) pour une entrée en production rapide.', '/produits/plants.svg', 6),
('Plants de citronnier', 'Plants fruitiers', 3000, 'plant greffé', 'Citronnier greffé, production régulière toute l''année.', '/produits/plants.svg', 7),
('Engrais NPK 10-10-20', 'Intrants', 17500, 'sac de 50 kg', 'Fumure de fond et d''entretien pour cultures maraîchères, avec conseil de dose inclus.', '/produits/intrants.svg', 8),
('Urée 46 %', 'Intrants', 16000, 'sac de 50 kg', 'Apport azoté de couverture — à fractionner selon le stade de la culture.', '/produits/intrants.svg', 9),
('Fertilisant organique', 'Intrants', 6000, 'sac de 40 kg', 'Matière organique compostée pour améliorer la structure et la vie du sol.', '/produits/intrants.svg', 10),
('Piment frais', 'Produits agricoles', 1500, 'kg', 'Piment frais de nos parcelles, récolté à maturité. Selon disponibilité saisonnière.', '/produits/recolte.svg', 11),
('Gombo frais', 'Produits agricoles', 1000, 'kg', 'Gombo tendre cueilli du jour, idéal pour la revente ou la restauration.', '/produits/recolte.svg', 12),
('Papaye', 'Produits agricoles', 800, 'kg', 'Papaye solo sucrée, calibre homogène. Selon saison.', '/produits/recolte.svg', 13);

insert into realisations (titre, culture, surface, technique, resultats, description, image, icon, position) values
('Production de piment', 'Piment', '0,5 ha', 'Goutte-à-goutte, paillage, fertilisation fractionnée', 'Récoltes échelonnées sur 4 mois, calibre homogène', 'Conduite complète d''une parcelle de piment : pépinière, repiquage sur paillage, pilotage de la fertigation et suivi phytosanitaire hebdomadaire.', '/realisations/photos/piment-poivron-recolte.jpg', 'grass', 1),
('Culture de gombo', 'Gombo', '1 ha', 'Semis direct, irrigation goutte-à-goutte, lutte intégrée', 'Cueillettes régulières tous les 2 jours en pleine production', 'Itinéraire technique complet du semis à la récolte, avec un programme de protection raisonné contre la mouche blanche et les jassides.', '/realisations/photos/gombo-fiche-culture.jpg', 'spa', 2),
('Verger de papayers', 'Papaye', '0,75 ha', 'Plants sélectionnés, goutte-à-goutte, fumure organique', 'Entrée en production à 9 mois, fruits de bonne conservation', 'Mise en place d''un verger de papayers : choix variétal, densité de plantation, plan de fumure organo-minéral et gestion de l''irrigation.', '/realisations/photos/papaye-verger-parcelle.jpg', 'yard', 3),
('Production d''oignon', 'Oignon', '2 ha', 'Pépinière améliorée, planches surélevées, irrigation maîtrisée', 'Bulbes de bon calibre, bonne aptitude à la conservation', 'Encadrement d''une campagne d''oignon de contre-saison : conduite de la pépinière, repiquage à bonne densité et arrêt de l''irrigation raisonné avant récolte.', '/realisations/photos/oignon-goutte-a-goutte.jpg', 'compost', 4),
('Essai de tournesol', 'Tournesol', '1,5 ha', 'Semis mécanisé, fertilisation de fond, suivi des stades', 'Bonne levée et maturation homogène de la parcelle', 'Conduite d''une parcelle de tournesol en conditions pluviales : préparation du lit de semences, densité de semis et suivi jusqu''à la récolte.', '/realisations/tournesol.svg', 'wb_sunny', 5),
('Installation d''irrigation', 'Système goutte-à-goutte', '3 ha équipés', 'Pompage solaire, filtration, gaines à goutteurs intégrés', 'Économie d''eau et main-d''œuvre d''arrosage fortement réduite', 'Dimensionnement et installation complète d''un réseau goutte-à-goutte alimenté par pompage solaire, avec formation de l''exploitant à l''entretien du système.', '/realisations/photos/irrigation-installation-parcelle.jpg', 'water_drop', 6),
('Visites de terrain', 'Suivi-conseil chez les producteurs', 'Plusieurs exploitations suivies', 'Diagnostic au champ, recommandations écrites', 'Producteurs autonomes sur les gestes techniques clés', 'Visites régulières d''exploitations : observation des cultures, diagnostic des problèmes, démonstration des bons gestes et recommandations laissées au producteur.', '/realisations/photos/visite-terrain-producteur.jpg', 'groups', 7);

insert into articles (slug, titre, categorie, icon, resume, contenu, date) values
(
  'fiche-technique-piment',
  'Fiche technique : réussir sa culture de piment',
  'Fiche technique',
  'grass',
  $r$Pépinière, repiquage, fertilisation et récolte : les étapes clés d'une campagne de piment rentable, avec les erreurs à éviter.$r$,
  $j$[
    {
      "heading": "Pépinière : la base de tout",
      "paragraphs": [
        "Une bonne campagne de piment commence par une pépinière soignée. Semez sur un substrat léger et désinfecté, à l'ombre partielle, et arrosez en pluie fine matin et soir. Les plants sont prêts à repiquer entre 30 et 45 jours, au stade 4 à 6 vraies feuilles.",
        "Durcissez les plants une semaine avant le repiquage en réduisant progressivement l'ombrage et les arrosages : ils reprendront beaucoup mieux au champ."
      ]
    },
    {
      "heading": "Repiquage et densité",
      "list": [
        "Repiquer en fin de journée pour limiter le stress hydrique",
        "Écartements courants : 0,8 m entre lignes × 0,5 m sur la ligne",
        "Arroser abondamment juste après le repiquage",
        "Prévoir un paillage pour limiter évaporation et enherbement"
      ]
    },
    {
      "heading": "Fertilisation",
      "paragraphs": [
        "Le piment est exigeant. Apportez une fumure de fond organique bien décomposée (10 à 20 t/ha) complétée par un engrais de fond type NPK au repiquage, puis fractionnez les apports d'azote et de potassium pendant la floraison et la fructification. Un excès d'azote favorise le feuillage au détriment des fruits."
      ]
    },
    {
      "heading": "Récolte",
      "paragraphs": [
        "La récolte s'échelonne sur plusieurs mois. Cueillez régulièrement — tous les 7 à 10 jours — pour stimuler la production de nouveaux fruits, et triez dès la parcelle pour valoriser les meilleurs calibres au marché."
      ]
    }
  ]$j$::jsonb,
  '2026-06-02'
),
(
  'fertilisation-oignon',
  'Fertiliser l''oignon : fractionner pour de gros bulbes qui se conservent',
  'Fertilisation',
  'compost',
  $r$L'oignon répond très bien à une fertilisation fractionnée. Le calendrier des apports compte autant que les doses.$r$,
  $j$[
    {
      "heading": "Comprendre les besoins de la culture",
      "paragraphs": [
        "L'oignon a un système racinaire superficiel : il n'explore que les 20 à 30 premiers centimètres du sol. Les éléments nutritifs doivent donc être disponibles près de la surface, au bon moment. C'est pour cela que le fractionnement des apports donne de bien meilleurs résultats qu'un apport unique."
      ]
    },
    {
      "heading": "Le calendrier des apports",
      "list": [
        "Fumure de fond : matière organique bien décomposée avant repiquage — jamais de fumier frais",
        "Reprise (10–15 jours après repiquage) : premier apport NPK",
        "Début de bulbaison : deuxième apport, renforcé en potassium",
        "Arrêter tout apport d'azote 3 à 4 semaines avant la récolte"
      ]
    },
    {
      "heading": "L'erreur qui coûte cher",
      "paragraphs": [
        "L'azote tardif est l'ennemi de la conservation : il retarde la maturité, donne des cous épais qui sèchent mal et des bulbes qui pourrissent au stockage. Si votre objectif est de vendre plusieurs mois après la récolte, la discipline sur les derniers apports fait toute la différence.",
        "Couplez la fin de la fertilisation avec la réduction progressive de l'irrigation : c'est ce duo qui donne des bulbes fermes, bien tuniqués, aptes à la conservation."
      ]
    }
  ]$j$::jsonb,
  '2026-05-12'
),
(
  'lutte-integree-maladies',
  'Gestion des maladies : les principes de la lutte intégrée',
  'Protection des cultures',
  'pest_control',
  $r$Traiter moins mais mieux : comment la prévention, l'observation et les seuils d'intervention réduisent les pertes et les coûts.$r$,
  $j$[
    {
      "heading": "Prévenir avant de guérir",
      "paragraphs": [
        "La majorité des problèmes sanitaires se joue avant l'apparition des symptômes. Rotation des cultures, semences saines, drainage correct, densités raisonnables et outils désinfectés éliminent une grande partie du risque sans dépenser un franc en produits."
      ]
    },
    {
      "heading": "Observer et décider sur des seuils",
      "list": [
        "Visiter la parcelle au moins deux fois par semaine, tôt le matin",
        "Examiner la face inférieure des feuilles, là où tout commence",
        "N'intervenir que si le seuil de nuisibilité est atteint, pas au premier insecte vu",
        "Tenir un cahier de parcelle : date, symptôme, décision, résultat"
      ]
    },
    {
      "heading": "Traiter juste, en dernier recours",
      "paragraphs": [
        "Quand le traitement devient nécessaire, le choix du produit, la dose homologuée et le respect du délai avant récolte ne se négocient pas. Alternez les familles de matières actives pour éviter les résistances, et traitez tôt le matin ou en fin de journée pour protéger les abeilles et améliorer l'efficacité.",
        "Un traitement raisonné coûte moins cher et protège la santé du producteur, du consommateur et de la parcelle elle-même."
      ]
    }
  ]$j$::jsonb,
  '2026-04-20'
),
(
  'goutte-a-goutte-rentabilite',
  'Le goutte-à-goutte est-il rentable pour une petite exploitation ?',
  'Innovation',
  'water_drop',
  $r$Économie d'eau, gain de main-d'œuvre, rendements : ce que change réellement le goutte-à-goutte, et à partir de quelle surface l'investissement se justifie.$r$,
  $j$[
    {
      "heading": "Ce que le goutte-à-goutte change vraiment",
      "paragraphs": [
        "Le goutte-à-goutte apporte l'eau directement au pied de la plante, sans mouiller les allées ni le feuillage. Résultat : 30 à 50 % d'eau économisée par rapport à l'arrosage manuel, moins de maladies foliaires, moins d'enherbement entre les lignes, et des heures de main-d'œuvre libérées chaque jour pour d'autres tâches.",
        "C'est aussi la porte d'entrée vers la fertigation : appliquer les engrais dissous dans l'eau d'irrigation, en petites doses régulières, exactement là où les racines les absorbent."
      ]
    },
    {
      "heading": "Les conditions de la rentabilité",
      "list": [
        "Une source d'eau fiable (forage, bassin, puits équipé)",
        "Une filtration correcte — le premier poste de panne est le goutteur bouché",
        "Des cultures à bonne valeur ajoutée : maraîchage, arboriculture",
        "Un minimum d'entretien : purge des gaines, nettoyage des filtres"
      ]
    },
    {
      "heading": "Notre retour de terrain",
      "paragraphs": [
        "Sur les parcelles maraîchères que nous équipons, l'investissement se rembourse généralement en une à deux campagnes, surtout lorsque le pompage est solaire et que la culture est bien valorisée au marché. Le point critique n'est presque jamais le matériel : c'est le dimensionnement initial et la formation de l'exploitant à l'entretien du réseau.",
        "Avant d'investir, faites établir un devis sur la base d'un vrai diagnostic de la parcelle : surface, pente, qualité de l'eau et culture prévue. Un système bien dimensionné dès le départ évite des années de bricolage."
      ]
    }
  ]$j$::jsonb,
  '2026-03-15'
);
