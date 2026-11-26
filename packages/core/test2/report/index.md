# Scan CI de bpeui

Le scan du 25 novembre 2026 bloquait la livraison avec 131 constats, dont 65
critiques ou élevés. Après les correctifs de la branche `scan-fixes`, la
décision est **conforme**. Il reste un seul constat de gravité moyenne :
Quill 1.3.7, gardé volontairement.

## Progression

::: cards
{found, number}
{part, bar}
{bloqué, color red}
{conforme, color green}

Avant · 07:58
  found 131
  part 131/131
  Scan de départ
  65 bloquants · 1379 composants
  bloqué

Étape 1 · 14:12
  found 29
  part 29/131
  Points bloquants levés
  0 bloquant · 1278 composants
  conforme

Étape 2 · 15:25
  found 5
  part 5/131
  Niveau 1 et code
  0 bloquant · 1274 composants
  conforme

Étape 3 · 15:29
  found 1
  part 1/131
  Niveau 2 : glob et minimatch
  0 bloquant · 1262 composants
  conforme
:::

## Avant et après, par contrôle

| Contrôle | Moment | Critique | Élevée | Moyenne | Faible | Total |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Détection (fichiers) | avant | 2 | | | | 2 |
| | après | | | | | 0 |
| Analyse du code | avant | | 5 | 2 | | 7 |
| | après | | | | | 0 |
| Vulnérabilités connues | avant | 7 | 51 | 55 | 9 | 122 |
| | après | | | 1 | | 1 |

Les gravités critique et élevée bloquent la livraison. Les gravités moyenne
et faible sont seulement signalées.

## Grille des constats

Chaque ligne regroupe les constats qui ont la même cause et le même
traitement. Les 131 constats de départ se répartissent sur 11 lignes.

::: grid
"type counts state"
"ctl  fix    commit"
"pk   why    ."
/ 16rem 1fr 7rem

{type, label Type de problème}
{ctl, label Contrôle, secondary}
{pk, label Paquets ou fichiers, secondary}
{counts, label Constats}
{fix, label Traitement, prose}
{why, label Pourquoi ce choix, prose, secondary}
{state, label État}
{commit, label Commit, secondary}
{critique, color red}
{élevée, color orange}
{moyenne, color yellow}
{faible, color grey}
{Résolu, color green}
{Non résolu, color yellow, mark}

--- Fichiers et code

Fichiers binaires sans propriétaire
  ctl Détection
  pk `LOGS/…Debug application.docx`, `docs/…Migration BPEUI.zip`
  counts critique 2
  fix Fichiers déplacés vers l'archive BPE, hors du dépôt.
  why Ce sont des documents de travail, pas du code. Le scan ne peut pas analyser leur contenu.
  state Résolu
  commit 3973dfa

`eval` sur une expression construite
  ctl Analyse du code
  pk `tools/style-shots/` : css-usage, shot-buttons, walk
  counts élevée 5
  fix Les données vont à la page par `Runtime.callFunctionOn` (CDP), comme arguments.
  why L'outil construisait du code sous forme de texte. Avec des arguments, il n'y a plus de code construit, et le résultat est le même.
  state Résolu
  commit 6d70909

Expression régulière non littérale
  ctl Analyse du code
  pk `dev-auth.service.ts`, `mock-backend/runtime/controls.ts`
  counts moyenne 2
  fix Lecture des paramètres d'URL avec `URLSearchParams`.
  why C'est l'API standard du navigateur. Elle donne les mêmes valeurs pour tous les contrôles documentés.
  state Résolu
  commit df3c59a

--- Dépendances bloquantes

Dépendances de Protractor
  ctl Vulnérabilités connues
  pk adm-zip, request, form-data 2.3.3, tough-cookie 2.5, qs 6.5.5, uuid 3.4, xml2js, tmp
  counts critique 1, élevée 10, moyenne 10, faible 1
  fix Protractor, la configuration e2e et le dossier `e2e/` sont supprimés.
  why Angular 20 abandonne Protractor. Le seul test e2e n'a jamais passé. La suite de caractérisation couvre le comportement.
  state Résolu
  commit d024aff

Angular et outillage de build
  ctl Vulnérabilités connues
  pk @angular/router, @angular/common, @modelcontextprotocol/sdk, vite, undici, piscina, handlebars, fast-uri, brace-expansion, et 10 autres
  counts critique 5, élevée 29, moyenne 19, faible 4
  fix Angular 20.3.30 → 20.3.35, CLI et devkit 20.3.35 → 20.3.43, lockfile régénéré.
  why Ce sont des versions correctives de la même version mineure 20.3. L'API ne change pas.
  state Résolu
  commit d024aff

Anciennes versions de uuid
  ctl Vulnérabilités connues
  pk uuid 8.3.2, uuid 9.0.1, uuid 10.0.0
  counts élevée 3
  fix Override `uuid ^11.1.1` : une seule version corrigée pour tout l'arbre.
  why Les paquets parents fixent d'anciennes versions et ne publient pas de correctif.
  state Résolu
  commit d024aff

Lecteur PDF, pdf.js 2.14
  ctl Vulnérabilités connues
  pk pdfjs-dist 2.14.305 (CVE-2024-4367), tar 6.2.1
  counts critique 1, élevée 9, moyenne 3
  fix ng2-pdf-viewer 9 → 10 (pdf.js 4.8). Le worker est servi en `.mjs`.
  why CVE-2024-4367 permet d'exécuter du JavaScript avec un PDF piégé. L'application affiche des PDF.
  state Résolu
  commit d024aff

--- Dépendances signalées, niveau 1

Correctifs dans la plage déclarée
  ctl Vulnérabilités connues
  pk hono 4.13.22, @hono/node-server 2.1.11, ip-address 10.7.6, postcss-selector-parser 7.2.1, serialize-javascript 7.1.4
  counts moyenne 14, faible 4
  fix Lockfile rafraîchi, sans changement de `package.json`.
  why Les versions corrigées respectent les plages que les parents déclarent déjà.
  state Résolu
  commit 7b2616d

Versions fixées par un parent
  ctl Vulnérabilités connues
  pk qs 6.15.3, ajv 8.12.0 dans @cci/schematics
  counts moyenne 4
  fix Overrides `qs ^6.16.1` et `@cci/schematics › ajv ^8.18.0`.
  why Le parent bloque l'ancienne version. L'override force la version corrigée dans la même version majeure.
  state Résolu
  commit 7b2616d

--- Dépendances signalées, niveau 2

Correctif seulement dans une nouvelle majeure
  ctl Vulnérabilités connues
  pk glob 10.5.0, glob 13.0.6, minimatch 9.0.9, minimatch 10.2.6
  counts moyenne 4
  fix Overrides limités par plage : glob 9 à 14.0.1 → 14, minimatch 7 à 11.0.0 → 11.
  why Glob 7 et minimatch 3, utilisés par jest et eslint 8, ne sont pas touchés. Un test du CLI confirme que glob 14 fonctionne.
  state Résolu
  commit 60ca625

--- Gardé volontairement

Éditeur de texte Quill 1
  ctl Vulnérabilités connues
  pk quill 1.3.7 (CVE-2021-3163)
  counts moyenne 1
  fix Aucun pour l'instant. Quill reste en 1.3.7.
  why Quill 2 est une réécriture. Le HTML enregistré change, les listes ont un nouveau modèle et `quill.min.js` n'existe plus.
  state Non résolu
  commit décision reportée
:::

::: open
**Quill 2, décision reportée**
Avant de passer à Quill 2, il faut ouvrir chaque texte de la page d'accueil
et des messages de maintenance, l'enregistrer, et comparer le HTML avant et
après. Le constat est moyen et ne bloque pas.
:::

## Vérifications

::: cards
`npm test`
  319 sur 319, après chaque niveau

`npm run lint`
  0 erreur

`npm run prod`
  build AOT réussi

`verify:mock-absent`
  aucun code du mock dans `dist/`

ci-scan
  conforme, 1 constat moyen
:::

## Rapports bruts

:::: details Rapport après : 1 constat (15:29)
::: grid
"res sev by"
/ 1fr 7rem 8rem

{res, label Résultat}
{sev, label Gravité}
{by, label Trouvé par}
{moyenne, color yellow}

`quill@1.3.7` CVE-2021-3163
  sev moyenne
  by osv, grype
:::
::::

:::: details Rapport avant : 131 constats (07:58)
Chaque constat renvoie à la ligne de la grille qui le traite.

::: grid
"res sev by fix"
/ 1fr 6rem 7rem 11rem

{res, label Résultat}
{sev, label Gravité}
{by, label Trouvé par}
{fix, label Traité par}
{critique, color red}
{élevée, color orange}
{moyenne, color yellow}
{faible, color grey}

`LOGS/20260921 - Debug application.docx`
  sev critique
  by ci-scan
  fix [Fichiers binaires](#fichiers-binaires-sans-proprietaire)

`docs/20260914 - Migration BPEUI.zip`
  sev critique
  by ci-scan
  fix [Fichiers binaires](#fichiers-binaires-sans-proprietaire)

`tools/style-shots/css-usage.mjs:54` · eval.javascript_eval_rule-eval-with-expression
  sev élevée
  by opengrep
  fix [eval](#eval-sur-une-expression-construite)

`tools/style-shots/css-usage.mjs:70` · eval.javascript_eval_rule-eval-with-expression
  sev élevée
  by opengrep
  fix [eval](#eval-sur-une-expression-construite)

`tools/style-shots/shot-buttons.mjs:19` · eval.javascript_eval_rule-eval-with-expression
  sev élevée
  by opengrep
  fix [eval](#eval-sur-une-expression-construite)

`tools/style-shots/shot-buttons.mjs:42` · eval.javascript_eval_rule-eval-with-expression
  sev élevée
  by opengrep
  fix [eval](#eval-sur-une-expression-construite)

`tools/style-shots/walk.mjs:56` · eval.javascript_eval_rule-eval-with-expression
  sev élevée
  by opengrep
  fix [eval](#eval-sur-une-expression-construite)

`@angular/router@20.3.30` CVE-2026-111752
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`@angular/router@20.3.30` CVE-2026-101896
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`@modelcontextprotocol/sdk@1.30.0` CVE-2026-111767
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`@modelcontextprotocol/sdk@1.30.0` CVE-2026-111768
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`@modelcontextprotocol/sdk@1.30.0` CVE-2026-104850
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`@modelcontextprotocol/sdk@1.30.0` GHSA-f897-62hf-6gxq
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`adm-zip@0.5.18` CVE-2026-77301
  sev élevée
  by osv, grype
  fix [Protractor](#dependances-de-protractor)

`adm-zip@0.5.18` CVE-2026-114102
  sev élevée
  by osv
  fix [Protractor](#dependances-de-protractor)

`adm-zip@0.5.18` CVE-2026-102282
  sev élevée
  by osv, grype
  fix [Protractor](#dependances-de-protractor)

`adm-zip@0.5.18` CVE-2026-92000
  sev élevée
  by osv
  fix [Protractor](#dependances-de-protractor)

`adm-zip@0.5.18` CVE-2026-39244
  sev élevée
  by osv, grype
  fix [Protractor](#dependances-de-protractor)

`body-parser@1.20.6` CVE-2026-111181
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`body-parser@2.3.0` CVE-2026-111181
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`brace-expansion@1.1.18` CVE-2026-102276
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`brace-expansion@1.1.18` CVE-2026-102278
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`brace-expansion@2.1.4` CVE-2026-102276
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`brace-expansion@2.1.4` CVE-2026-102278
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`brace-expansion@5.0.9` CVE-2026-102276
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`brace-expansion@5.0.9` CVE-2026-102278
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`compression@1.8.1` CVE-2026-87776
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`fast-uri@3.1.6` CVE-2026-84394
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`fast-uri@3.1.6` CVE-2026-84292
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`follow-redirects@1.16.0` CVE-2026-111755
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`follow-redirects@1.16.0` CVE-2026-116689
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`follow-redirects@1.16.0` CVE-2026-111756
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`form-data@2.3.3` CVE-2025-7783
  sev critique
  by osv, grype
  fix [Protractor](#dependances-de-protractor)

`form-data@2.3.3` CVE-2026-12143
  sev élevée
  by osv, grype
  fix [Protractor](#dependances-de-protractor)

`handlebars@4.7.9` CVE-2026-106446
  sev critique
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`handlebars@4.7.9` CVE-2026-106445
  sev critique
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`launch-editor@2.14.1` CVE-2026-112942
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`pdfjs-dist@2.14.305` CVE-2024-4367
  sev élevée
  by osv, grype
  fix [Lecteur PDF](#lecteur-pdf-pdf-js-2-14)

`piscina@5.2.0` CVE-2026-102992
  sev critique
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`proxy-addr@2.0.7` CVE-2026-90711
  sev critique
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`shell-quote@1.10.0` CVE-2026-102422
  sev critique
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`source-map-js@1.2.1` CVE-2026-93749
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`tar@6.2.1` CVE-2026-59873
  sev critique
  by osv, grype
  fix [Lecteur PDF](#lecteur-pdf-pdf-js-2-14)

`tar@6.2.1` CVE-2026-24842
  sev élevée
  by osv, grype
  fix [Lecteur PDF](#lecteur-pdf-pdf-js-2-14)

`tar@6.2.1` CVE-2026-26960
  sev élevée
  by osv, grype
  fix [Lecteur PDF](#lecteur-pdf-pdf-js-2-14)

`tar@6.2.1` CVE-2026-23745
  sev élevée
  by osv, grype
  fix [Lecteur PDF](#lecteur-pdf-pdf-js-2-14)

`tar@6.2.1` CVE-2026-59874
  sev élevée
  by osv, grype
  fix [Lecteur PDF](#lecteur-pdf-pdf-js-2-14)

`tar@6.2.1` CVE-2026-31802
  sev élevée
  by osv, grype
  fix [Lecteur PDF](#lecteur-pdf-pdf-js-2-14)

`tar@6.2.1` CVE-2026-29786
  sev élevée
  by osv, grype
  fix [Lecteur PDF](#lecteur-pdf-pdf-js-2-14)

`tar@6.2.1` CVE-2026-73566
  sev élevée
  by osv, grype
  fix [Lecteur PDF](#lecteur-pdf-pdf-js-2-14)

`tar@6.2.1` CVE-2026-23950
  sev élevée
  by osv, grype
  fix [Lecteur PDF](#lecteur-pdf-pdf-js-2-14)

`tmp@0.0.30` CVE-2026-44705
  sev élevée
  by osv, grype
  fix [Protractor](#dependances-de-protractor)

`undici@6.28.0` CVE-2026-109383
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`undici@6.28.0` CVE-2026-87018
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`undici@6.28.0` CVE-2026-19534
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`undici@6.28.0` CVE-2026-109869
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`uuid@10.0.0` CVE-2026-41907
  sev élevée
  by osv, grype
  fix [uuid](#anciennes-versions-de-uuid)

`uuid@3.4.0` CVE-2026-41907
  sev élevée
  by osv, grype
  fix [Protractor](#dependances-de-protractor)

`uuid@8.3.2` CVE-2026-41907
  sev élevée
  by osv, grype
  fix [uuid](#anciennes-versions-de-uuid)

`uuid@9.0.1` CVE-2026-41907
  sev élevée
  by osv, grype
  fix [uuid](#anciennes-versions-de-uuid)

`vite@7.3.6` CVE-2026-112942
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`webpack-dev-middleware@7.4.2` CVE-2026-76844
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`zod@4.1.13` CVE-2023-54404
  sev élevée
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`adm-zip@0.5.18` GHSA-8238-w5pm-2374
  sev élevée
  by grype
  fix [Protractor](#dependances-de-protractor)

`adm-zip@0.5.18` GHSA-rcw4-f5rp-g42v
  sev élevée
  by grype
  fix [Protractor](#dependances-de-protractor)

`src/app/core/keycloak/dev-auth.service.ts:92` · dos.javascript_dos_rule-non-literal-regexp
  sev moyenne
  by opengrep
  fix [Regex non littérale](#expression-reguliere-non-litterale)

`src/app/core/mock-backend/runtime/controls.ts:193` · dos.javascript_dos_rule-non-literal-regexp
  sev moyenne
  by opengrep
  fix [Regex non littérale](#expression-reguliere-non-litterale)

`@angular/common@20.3.30` CVE-2026-111753
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`@hono/node-server@2.1.1` CVE-2026-126210
  sev moyenne
  by osv, grype
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`@hono/node-server@2.1.1` CVE-2026-126343
  sev moyenne
  by osv, grype
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`@hono/node-server@2.1.1` CVE-2026-118663
  sev moyenne
  by osv, grype
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`@modelcontextprotocol/sdk@1.30.0` CVE-2026-111769
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`@modelcontextprotocol/sdk@1.30.0` CVE-2026-111771
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`adm-zip@0.5.18` CVE-2026-114103
  sev moyenne
  by osv
  fix [Protractor](#dependances-de-protractor)

`adm-zip@0.5.18` CVE-2026-114104
  sev moyenne
  by osv
  fix [Protractor](#dependances-de-protractor)

`adm-zip@0.5.18` CVE-2026-76845
  sev moyenne
  by osv, grype
  fix [Protractor](#dependances-de-protractor)

`ajv@8.12.0` CVE-2025-69873
  sev moyenne
  by osv, grype
  fix [Overrides](#versions-fixees-par-un-parent)

`brace-expansion@1.1.18` CVE-2026-102277
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`brace-expansion@2.1.4` CVE-2026-102277
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`brace-expansion@5.0.9` CVE-2026-102277
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`fast-uri@3.1.6` CVE-2026-110725
  sev faible
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`fast-uri@3.1.6` CVE-2026-86472
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`fast-uri@3.1.6` CVE-2026-110306
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`fast-uri@3.1.6` CVE-2026-110180
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`fast-uri@3.1.6` CVE-2026-110095
  sev faible
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`glob@10.5.0` CVE-2026-118773
  sev moyenne
  by osv, grype
  fix [glob et minimatch](#correctif-seulement-dans-une-nouvelle-majeure)

`glob@13.0.6` CVE-2026-118773
  sev moyenne
  by osv, grype
  fix [glob et minimatch](#correctif-seulement-dans-une-nouvelle-majeure)

`handlebars@4.7.9` CVE-2026-106444
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`hono@4.13.5` CVE-2026-126359
  sev faible
  by osv, grype
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`hono@4.13.5` CVE-2026-126355
  sev moyenne
  by osv, grype
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`hono@4.13.5` CVE-2026-126356
  sev moyenne
  by osv, grype
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`hono@4.13.5` CVE-2026-126357
  sev moyenne
  by osv, grype
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`hono@4.13.5` CVE-2026-109955
  sev moyenne
  by osv
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`hono@4.13.5` CVE-2026-126358
  sev moyenne
  by osv, grype
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`hono@4.13.5` CVE-2026-93981
  sev moyenne
  by osv, grype
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`ip-address@10.7.0` CVE-2026-101911
  sev moyenne
  by osv, grype
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`ip-address@10.7.0` CVE-2026-101912
  sev moyenne
  by osv, grype
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`ip-address@10.7.0` CVE-2026-111997
  sev moyenne
  by osv, grype
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`launch-editor@2.14.1` CVE-2026-112943
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`launch-editor@2.14.1` CVE-2026-112944
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`minimatch@10.2.6` CVE-2026-118764
  sev moyenne
  by osv, grype
  fix [glob et minimatch](#correctif-seulement-dans-une-nouvelle-majeure)

`minimatch@9.0.9` CVE-2026-118764
  sev moyenne
  by osv, grype
  fix [glob et minimatch](#correctif-seulement-dans-une-nouvelle-majeure)

`postcss-selector-parser@7.1.5` CVE-2026-104844
  sev moyenne
  by osv, grype
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`qs@6.15.3` CVE-2026-82417
  sev moyenne
  by osv, grype
  fix [Overrides](#versions-fixees-par-un-parent)

`qs@6.15.3` CVE-2026-110816
  sev moyenne
  by osv, grype
  fix [Overrides](#versions-fixees-par-un-parent)

`qs@6.15.3` CVE-2026-82562
  sev moyenne
  by osv, grype
  fix [Overrides](#versions-fixees-par-un-parent)

`qs@6.16.0` CVE-2026-110816
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`qs@6.5.5` CVE-2026-82417
  sev moyenne
  by osv, grype
  fix [Protractor](#dependances-de-protractor)

`qs@6.5.5` CVE-2025-15284
  sev moyenne
  by osv, grype
  fix [Protractor](#dependances-de-protractor)

`quill@1.3.7` CVE-2021-3163
  sev moyenne
  by osv, grype
  fix [Quill](#editeur-de-texte-quill-1)

`request@2.88.2` CVE-2023-28155
  sev moyenne
  by osv, grype
  fix [Protractor](#dependances-de-protractor)

`serialize-javascript@7.1.1` CVE-2026-97711
  sev faible
  by osv, grype
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`serialize-javascript@7.1.1` CVE-2026-115754
  sev faible
  by osv
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`tar@6.2.1` CVE-2026-59875
  sev moyenne
  by osv, grype
  fix [Lecteur PDF](#lecteur-pdf-pdf-js-2-14)

`tar@6.2.1` CVE-2026-53655
  sev moyenne
  by osv, grype
  fix [Lecteur PDF](#lecteur-pdf-pdf-js-2-14)

`tar@6.2.1` CVE-2026-59871
  sev moyenne
  by osv, grype
  fix [Lecteur PDF](#lecteur-pdf-pdf-js-2-14)

`tmp@0.0.30` CVE-2025-54798
  sev faible
  by osv, grype
  fix [Protractor](#dependances-de-protractor)

`tough-cookie@2.5.0` CVE-2023-26136
  sev moyenne
  by osv, grype
  fix [Protractor](#dependances-de-protractor)

`undici@6.28.0` CVE-2026-85024
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`undici@6.28.0` CVE-2026-109924
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`undici@6.28.0` CVE-2026-109932
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`undici@6.28.0` CVE-2026-18540
  sev faible
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`vite@7.3.6` CVE-2026-112943
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`vite@7.3.6` CVE-2026-112945
  sev faible
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`vite@7.3.6` CVE-2026-112944
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`vite@7.3.6` CVE-2026-112946
  sev moyenne
  by osv, grype
  fix [Angular et build](#angular-et-outillage-de-build)

`xml2js@0.4.23` CVE-2023-0842
  sev moyenne
  by osv, grype
  fix [Protractor](#dependances-de-protractor)

`hono@4.13.5` CVE-2026-111757
  sev moyenne
  by grype
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`serialize-javascript@7.1.1` CVE-2026-115897
  sev faible
  by grype
  fix [Plage déclarée](#correctifs-dans-la-plage-declaree)

`adm-zip@0.5.18` GHSA-c6fg-446q-cg94
  sev moyenne
  by grype
  fix [Protractor](#dependances-de-protractor)

`adm-zip@0.5.18` GHSA-p634-w6r4-rjp2
  sev moyenne
  by grype
  fix [Protractor](#dependances-de-protractor)

:::
::::
