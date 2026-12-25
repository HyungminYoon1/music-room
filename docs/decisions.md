# Decisions

## D09 — MIDI import, variable musical time and repository rename (2026-10-19)

- Context: user requests existing MIDI -> edit instruments/notes -> save, selectable parts beyond 16, and repository name music-room. User separately approved preserving mid-song tempo/meter by extending the documented time axis while retaining 16 tracks/4096 notes/free browser operation.
- Options: flatten to initial tempo/meter, keep opaque original bytes, or parse bounded musical events into an explicit time model. Choose pure SMF parser and version-2 tempo/meter maps. Keep v1 readable and its validation unchanged. No new runtime library/backend/upload/permission/account.
- Data/resource policy: 512 imported bars, max 2048 tempo/meter changes each, 2MB file, 256 source tracks/512 chunks/200k events/100k candidate notes/20k retained channel events, 1e9 ticks. Revalidate selected parts against 15 melodic + 1 kit/4096 notes/A0–C8. Exact MIDI microseconds are retained; rescale PPQ to 960 with explicit rounding warning. Partial measures preserve note positions. Limit rendered engraving to 128 pages/on-grid boundaries; preserve MIDI/XML even when engraving is refused. Retain WAV180s/sample cache/live voice boundaries.
- Musical fidelity: track/channel parts, GM programs and changes, names, notes/velocity, initial mix and global tempo/meter. Preserve CC/pedal/bend for MIDI but disclose they are not played. Missing GM samples use explicit local approximation. Explicit instrument change replaces programs/bank selection. Omit lyrics/key-signature/marker/SysEx/pressure with a pre-import notice. Reject format2 and SMPTE instead of fabricating a conversion. No silent note truncation.
- Resource follow-up: tests exposed extreme tempo/sub-50ms loop risk and 12,291 transient node allocations for a 4096-note chord despite the existing live cap. Bound exact imported tempo to 4–1000 BPM, reject loops below 50ms and allocate at most 96 voices per scheduling window (in addition to the active cap). Do not alter stored notes or full offline output. The rejecting/allocations tests fail before fixes and pass afterward.
- Replacement policy: file preview and selection are memory-only; confirmation is required before replace/autosave. Use existing generation guard across JSON and MIDI reads so later edits/files win. Keep original storage key and malformed-data protection; JSON export remains the backup path. Version2 avoids an older app silently playing a variable-tempo song as fixed tempo.
- Rename: user explicitly supersedes D08's old-address constraint. Rename existing GitHub repo without deleting/recreating it; update origin and gallery URL/source/image metadata. Same github.io origin and same save key preserve browser songs. Do not reuse old repository name, create a redirect repo or mutate personal root site. GitHub does not redirect old Pages URLs.
- Affected: timeline/midi-import/model/instruments/audio/editing/notation/app, HTML/CSS, tests/tools, architecture/requirements/README/package identity, WEB LAB metadata/link tests/preview and remote repository settings.
- Review: failure-first parser and late-controller tests; real import/choose/cancel/edit/export/reimport, variable-tempo WAV duration, stale reads and 320/390 layouts; legacy suite; Windows/Linux CI and new public URL checked separately. Physical devices/Safari and external DAW interoperability remain separately unverified.

## D07 — Evidence-first boundary and stale-input repair (2026-10-13)

Context: the new post-maintenance audit executed failing assertions before product edits; see [edge audit](edge-cases-20261013.md). Async file completion could replace a later accepted file, edit/new document, or still-focused typed text.

Options: block the whole editor while reading, accept whichever read finishes last, or invalidate pending reads when newer user input takes precedence. Decision: keep a page-memory generation in app.js; capture it at file selection, invalidate on subsequent input/edit/undo/redo/replacement and relevant gestures/jobs, and ignore stale completion/error before parsing or confirmation. Clear the file input immediately so older completion cannot clear a newer file. Rationale: preserve the user's newer work without freezing the editor or changing persisted data.

Additional boundary decision: Keep2MB import and1.9MB autosave thresholds as UTF-8 bytes, retaining unknown project metadata and preserving oversized editable work for file export. Require numeric meter components, consistent with app-created project data; do not coerce malformed imports or migrate saved documents. Audio tests use explicit stubs only for scheduling/cancellation; no fidelity claim.

Affected files: dist/src/app.js, dist/src/model.js, test/edge.test.js, test/audio-edge.test.js, tools/edge-browser.mjs, docs/edge-cases-20261013.md, docs/verification.md, docs/decisions.md. No architecture/layer/schema/storage-key/resource-limit/dependency expansion. Review: the exact failing assertions pass after fixes; full suite and real1440/390/320 interactions/export harness pass. Baseline-passing tests remain coverage additions. Physical hardware, external editor interoperability and remote CI/live require separate review; parent owns publication.

## D06 — Stable note editing, bounded group movement and a short practice project (2026-10-13)

Context: recreating note nodes lost keyboard focus after one arrow edit; Escape/pointer cancellation committed a drag. Per-note boundary clipping could change intervals within a selected phrase. Options: individually clamp each note, refuse every boundary move, or clamp one shared time/pitch delta. Decision: the pure model computes one bounded integer delta for the group; app keeps grid/note focus, restores cancelled drags, preserves selection/track on rejected changes and avoids pushing unchanged projects into history. Inputs/composition and native button Space handling retain their own behavior. Decision: add a validated two-bar/two-track question/response project behind explicit replacement confirmation, with an optional four-step practice panel. Rationale: preserve a phrase and make exact timing, mixing and file portability easy to try. Affected: model/app/index/styles, model tests and browser verification tools. No schema, dependency, audio fidelity, export resolution, account or storage-boundary change. Review: focused consecutive keys, Escape, group boundary pointer move, exact 1/419 ticks, imported files, quota/180-second refusal, every existing export and desktop/mobile QA. Listening quality and external DAW compatibility remain NOT_RUN.

## D01 — local composition and bounded resources (2026-10-09)

Context: an independent, free creative tool must preserve existing WEB LAB records. Options: shared schema, backend storage, own local key. Decision: own bounded key, JSON files, eight tracks/4096 notes and a 180-second WAV limit. No API, ranking or shared-summary writes. Invalid autosave remains untouched pending explicit replacement. Rationale: no account costs or migration/data-loss risk. Files: model, app, audio, CSP. Review: actual browser quota failures and imports, not just static checks.

## D02 — exact playback versus readable engraving

Options: silently round all notes, claim arbitrary microtiming is standard notation, separate views. Decision: 960-tick performance timing for edit/audio/MIDI/MusicXML; explicitly labelled 1/16-grid printed SVG/PDF. VexFlow 4.2.5 and jsPDF 4.2.1 are pinned, locally bundled; PDF pages are rasterized at 300 dpi while SVG remains vector. Rationale: precise edits without misleading notation or remote font dependencies. Files: model, notation, vendor entry/build, UI. Review: measure actual file headers, bar durations and PDF page count.

## D03 — piano redistribution and audio lifecycle

Options: oscillator-only piano, giant raw bank, selected licensed MP3 samples. Decision: 15 same-origin Salamander samples redistributed by Tone.js, authored by Alexander Holm, CC BY 3.0. Keep source README and attribution; do not claim original 16 velocity layers or uncompressed fidelity. Other instruments are labelled synthesized. Use explicit actions, finite voices, look-ahead scheduling, generation cancellation and page-hide stop. Rationale: actual piano timbre with modest downloads and no tracking. Files: audio, assets/piano, assets/licenses, README. Review: sample decoding, cancellation and offline output waveform.

## D04 — local UI font

Reuse unmodified Pretendard Variable 1.3.9 (SIL OFL 1.1) with full license. No remote fonts. Retain native/system fallbacks for SVG title text. Files: assets/fonts, CSS. Review: downloads remain readable without a network font service.

## D05 — complete bundled notices

Bundle only VexFlow's Bravura/Custom entry, not unused Petaluma/Gonville/Leland fonts. Retain the Steinberg Bravura SIL OFL 1.1 notice and copyright alongside VexFlow's MIT. Generate a combined notice from every bundled dependency identified by esbuild's metafile; fail the build if a license is missing. Preserve upstream legal comments and generated template-string content rather than trimming JavaScript whitespace. Limit Git whitespace-check exceptions to the generated vendor and upstream piano README; authored sources remain checked. See [Git attributes](https://git-scm.com/docs/gitattributes#_checking_whitespace_errors). Rationale: provenance must include transitive runtime code, not just top-level packages. Files: vendor entry, build script, attributes, assets/licenses, README. Review: rebuild in CI before publishing committed local assets; do not download fonts at runtime.
## D08 — 2026-10-19: MUSIC ROOM and orchestral editing

- Context: user explicitly approved 16 tracks and redistributable real orchestra recordings; ease of use and instrument variety are mandatory. Previous eight-track/piano-only boundary is superseded by this approval.
- Options: keep synthetic presets; remote soundfont/CDN; bundle an entire multi-GB library; redistribute a compact licensed subset. Choose pinned VSCO CE CC0 recordings, prepared locally with provenance/hashes and lazy same-origin loading. No runtime CDN, accounts, fees or new dependencies.
- Decision: brand MUSIC ROOM · 작곡실; keep score-lab URL, version-1 projects and score-lab-project-v1. Preserve six legacy engines so old songs are not silently revoiced. Sixteen total tracks means 15 melodic plus one unpitched kit, reserving GM channel 10; timpani remains pitched. The UI explains the budget before adding tracks.
- Sound/resource policy: one dynamic layer, mono PCM16 at source rate, 5s sustain / 9s one-shot bounds, 180ms crossfade sustain loops, 128 MiB decoded cache, four downloads, 96 live voices. WAV keeps the existing 180s bound and full composition. Loop playback schedules on one audio clock, without the old restart gap. No claim of multi-layer commercial-sampler fidelity.
- UX: searchable instrument families and audition, original editable starter arrangements, larger piano roll, select/draw/erase tools, chord insertion, group velocity/quantization and readable durations. Pure musical operations stay outside DOM orchestration. Automatic save remains local; damaged bytes are not replaced without confirmation.
- Affected: architecture/requirements/README, instruments/sampler/editing/templates/model/audio/app/notation, HTML/CSS, sample assets/preparation tool, tests and WEB LAB metadata/preview.
- Review: test old project roundtrip, new instrument programs/channels, audio cancellation/loop boundary/loading errors, exports, keyboard/pointer cancellation and mobile layout. Physical MIDI devices, VST plug-ins and external DAW interoperability are out of scope, not verified.

## 2026-12-23 · 제목 입력 저장 시점

입력란을 벗어나기 전까지 이전 제목에 대한 저장 완료 메시지가 남았다. 매 글자마다 전체 작업을 저장하면 한글 조합과 실행 취소 이력이 깨질 수 있다. dist/src/app.js에서 조합이 끝난 뒤 320ms 동안 입력이 없거나 입력을 마치면 기존 편집·저장 절차를 실행한다. 기존 저장 형식과 충돌 검사를 유지한다. 다른 탭에서 읽은 제목과 조합 중간 상태를 점검한다.

## 2026-12-25 · 트랙 이름 입력 중 저장

트랙 이름 입력 도중에는 화면 값과 저장본이 다를 수 있다. 키를 누를 때마다 전체 작업 이력을 추가하는 방법은 실행 취소 단위를 잘게 쪼갠다. dist/src/app.js에서 편집 중임을 표시하고 이탈 확인을 요청한다. 초점을 옮기거나 저장 단축키를 누르면 유효한 값을 기존 편집 절차로 확정한다. 단축키는 확정된 프로젝트만 내보낸다. 조합 입력과 잘못된 값, 다운로드한 파일과 재접속 후의 값을 함께 확인한다.
