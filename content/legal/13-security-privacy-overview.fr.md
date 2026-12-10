---
title: Aperçu sécurité et confidentialité
language: fr
suggested_route: /fr/legal/security
alternate_language: /legal/security
effective_date: 1er janvier 2025
last_updated: 12 novembre 2026
status: en vigueur
related_documents:
  - Politique de confidentialité (/fr/legal/privacy)
  - Entente de traitement des données (/fr/legal/dpa)
  - Sous-traitants (/fr/legal/subprocessors)
  - Politique d'utilisation acceptable (/fr/legal/acceptable-use)
---

# Aperçu sécurité et confidentialité

**Date d'entrée en vigueur :** 1er janvier 2025  
**Dernière mise à jour :** 12 novembre 2026

Filary traite vos factures, les coordonnées de vos clients et vos paiements. Cette page explique en langage clair comment nous les protégeons. Il s'agit d'un résumé; les engagements qui nous lient se trouvent dans la [Politique de confidentialité](/fr/legal/privacy) et l'[Entente de traitement des données](/fr/legal/dpa).

## Les paiements restent chez Stripe

- Les paiements sont traités par Stripe. Les numéros de carte sont saisis dans les formulaires de paiement sécurisés de Stripe et ne sont pas conservés par Filary.
- **Filary ne demande et ne conserve jamais vos identifiants bancaires.** Les coordonnées bancaires pour les versements sont fournies à Stripe.
- Filary reçoit l'état des paiements et des métadonnées limitées (montant, date, frais, marque de la carte et quatre derniers chiffres) afin de vous montrer ce qui a été payé.

## Comptes et sessions

- La connexion se fait à https://auth.getfilary.com. Les mots de passe sont conservés sous forme hachée, jamais en clair. Vous pouvez aussi vous connecter avec Google, Microsoft ou Discord.
- Les sessions utilisent des témoins sécurisés et expirent après une période d'inactivité, ou lorsque vous vous déconnectez.
- L'authentification à deux facteurs n'est pas actuellement offerte.

## Vérifications d'accès

- Chaque requête vers votre espace de travail est vérifiée sur le serveur pour confirmer que vous avez le droit de consulter ou de modifier ces données. Un utilisateur ne peut pas accéder aux clients, factures ou paiements d'un autre utilisateur.
- Les pages publiques (votre profil public comme /u/votre-nom, votre vitrine, un lien de facture que vous envoyez) n'affichent que ce que vous avez choisi de publier ou d'envoyer.
- L'accès interne aux données de production est limité à ce qui est nécessaire pour exploiter le Service et répondre à vos demandes de soutien.

## Données en transit et au repos

- Tout le trafic vers Filary utilise HTTPS (TLS).
- Les données au repos sont protégées au moyen du chiffrement offert par notre infrastructure d'hébergement, lorsque cette fonction est activée.
- L'application est hébergée par Vercel Inc. (États-Unis). Tous nos sous-traitants sont énumérés à [/fr/legal/subprocessors](/fr/legal/subprocessors).
- Les sauvegardes sont conservées jusqu'à 90 jours, puis supprimées ou écrasées.

## Filary Intelligence

L'assistant d'IA utilise vos données uniquement lorsque vous l'utilisez, et n'envoie pas de messages ni n'effectue d'opération financière sans votre approbation. Filary n'utilise pas votre contenu pour entraîner des modèles d'IA généraux. Si vous connectez votre propre fournisseur d'IA, les conditions de ce fournisseur s'appliquent. Consultez la [Politique d'utilisation des données par l'IA](/fr/legal/ai-data).

## Certifications

Filary ne détient actuellement aucune certification de sécurité de tiers (comme SOC 2 ou ISO 27001). Stripe maintient ses propres certifications pour le traitement des paiements; consultez la documentation de Stripe.

## En cas de problème

Si un incident touche vos renseignements personnels et présente un risque de préjudice sérieux, nous vous en avisons, ainsi que la Commission d'accès à l'information du Québec, comme l'exige la loi, et nous tenons un registre des incidents.

## Votre rôle

- Utilisez un mot de passe robuste et unique, et gardez-le confidentiel.
- Vérifiez les montants et les destinataires des factures avant de les envoyer.
- Avisez-nous immédiatement si vous remarquez une activité inhabituelle dans votre compte.

## Signaler un problème de sécurité

Écrivez à **security@getfilary.com** en indiquant **« Security »** en objet. Veuillez inclure les étapes pour reproduire le problème et l'URL touchée. Nous accuserons réception de votre signalement dans un délai de 3 jours ouvrables.

Lorsque vous signalez un problème de sécurité, veuillez :

- ne pas accéder aux données d'autres utilisateurs, ni les modifier ou les supprimer;
- ne pas perturber le Service (aucun déni de service ni pourriel);
- nous laisser un délai raisonnable pour corriger le problème avant de le divulguer publiquement.

Nous n'intenterons aucun recours contre une recherche menée de bonne foi qui respecte ces règles.
