import { useEffect, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Play, X } from 'lucide-react';

export interface TutorialLesson {
  id: string;
  step: string;
  title: string;
  stageTab: 'lex' | 'syntax' | 'semantic';
  filename: string;
  pgn: string;
  summary: string;
  points: string[];
  cheatSheet?: { syntax: string; meaning: string }[];
}

const LESSONS: TutorialLesson[] = [
  {
    id: 'pgn-format',
    step: '01',
    title: '01 // PGN INPUT FORMAT',
    stageTab: 'lex',
    filename: 'tutorial_opening.pgn',
    pgn: '1. e4 e5\n2. Nf3 Nc6\n3. Bc4 Bc5\n4. O-O Nf6\n',
    summary:
      'Enter Standard Algebraic Notation (SAN) move pairs numbered sequentially from 1. Each turn lists White then Black; the final turn may contain White alone.',
    points: [
      'Format each turn as <turn>. <White> <Black> separated by spaces or newlines.',
      'Pawns omit their piece letter (e4, d5). Other pieces use uppercase K, Q, R, B, or N.',
      'Use uppercase letter O (not zero 0) for castling: O-O or O-O-O.',
      'Optional suffixes + (check) and # (checkmate) and results (1-0, 0-1, 1/2-1/2, *) are accepted.',
      'Press Ctrl+Enter or click COMPILE to execute the C/Flex/Bison validator.',
    ],
    cheatSheet: [
      { syntax: '1.', meaning: 'Move number (sequential)' },
      { syntax: 'e4 / d5', meaning: 'Pawn move to square' },
      { syntax: 'Nf3 / Bc4', meaning: 'Piece move (K Q R B N)' },
      { syntax: 'exd5 / Qxf7', meaning: 'Capture marked with x' },
      { syntax: 'Nbd7 / R3h3', meaning: 'File or rank disambiguation' },
      { syntax: 'O-O / O-O-O', meaning: 'Kingside / queenside castling' },
      { syntax: 'e8=Q / g1=N', meaning: 'Pawn promotion (=Q =R =B =N)' },
      { syntax: '+ / #', meaning: 'Check / checkmate marker' },
      { syntax: '1-0 / 0-1 / *', meaning: 'Game result (or 1/2-1/2)' },
    ],
  },
  {
    id: 'lexical',
    step: '02',
    title: '02 // LEXICAL ANALYSIS (FLEX)',
    stageTab: 'lex',
    filename: 'tutorial_lexical_error.pgn',
    pgn: '1. e4 e5\n2. $f3 Nc6\n',
    summary:
      'Flex scans raw bytes using 8 ordered rules and applies longest-match so O-O-O is emitted as a single CASTLE token rather than O-O followed by an error.',
    points: [
      'Whitespace is skipped by RULE_1 while tracking exact line, column, and byte offsets.',
      'Every recognized token records its rule ID (RULE_2 to RULE_8) and regex pattern.',
      'Click any token chip or table row to highlight its exact span in the source editor.',
      'This example triggers RULE_8 (LEX_ERROR) on the unexpected $ character at line 2.',
    ],
  },
  {
    id: 'syntax',
    step: '03',
    title: '03 // SYNTAX ANALYSIS (BISON)',
    stageTab: 'syntax',
    filename: 'tutorial_syntax_error.pgn',
    pgn: '1. e4 e5 e6\n',
    summary:
      'Bison validates token order against 12 conflict-free LALR(1) productions (P1 to P12) covering game, turns, move_num, move, suffix, and result_opt.',
    points: [
      'Inspect Reductions for the bottom-up reduction log, or switch to Derivation Tree.',
      'Open the Grammar tab to see hit counts for each of the 12 actual Bison productions.',
      'Rule P4 expects strictly two moves per turn (White then Black).',
      'This example places three moves in turn 1, halting Bison with SYNTAX_ERROR on e6.',
    ],
  },
  {
    id: 'semantic',
    step: '04',
    title: '04 // SEMANTIC BOARD ENGINE',
    stageTab: 'semantic',
    filename: 'tutorial_ambiguous.pgn',
    pgn: '1. d4 d5\n2. c4 e6\n3. Nc3 Nf6\n4. Bg5 Nd7\n',
    summary:
      'Each SAN move runs through 4 ordered checks in board.c: SAN_PARSE, TARGET_OCCUPANCY, PROMOTION_RULE, and PIECE_RESOLUTION on an 8x8 grid.',
    points: [
      'Sliding pieces (Q, R, B) and 2-square pawn pushes verify that intermediate squares are clear.',
      'Captures must include x and land on an opposing piece; empty or self-captures are rejected.',
      'The board highlights candidate squares in amber when multiple pieces match a move.',
      'Here both Black knights (b8 and f6) can reach d7, triggering AMBIGUOUS_MOVE.',
    ],
  },
  {
    id: 'special-moves',
    step: '05',
    title: '05 // CAPTURES, CASTLING & PROMOTION',
    stageTab: 'semantic',
    filename: 'tutorial_promotion.pgn',
    pgn: '1. a4 b5\n2. axb5 g5\n3. b6 g4\n4. b7 g3\n5. e4 Nc6\n6. b8=Q gxf2+\n7. Ke2 fxg1=N+\n8. Rxg1 Rxb8\n*\n',
    summary:
      'Special moves update both piece coordinates and internal castling rights flags tracked across kings and corner rooks in board.c.',
    points: [
      'Non-pawn promotions and pawns reaching rank 1 or 8 without =Q/=R/=B/=N are rejected.',
      'Use file or rank disambiguation (e.g. Nbd7, R3h3, R1h2) whenever two pieces qualify.',
      'Castling checks CASTLE_NOTATION, KING_RIGHTS, ROOK_RIGHTS, and PATH_CLEAR.',
      'The CASTLE indicator under the board tracks K, Q, k, and q movement flags live.',
    ],
  },
  {
    id: 'replay-scope',
    step: '06',
    title: '06 // EXECUTION REPLAY & SCOPE',
    stageTab: 'lex',
    filename: 'valid_scholars_mate.pgn',
    pgn: '1. e4 e5\n2. Qh5 Nc6\n3. Bc4 Nf6\n4. Qxf7# 1-0\n',
    summary:
      'Use the Execution Trace terminal at the bottom to step through real events captured from Flex, Bison, and board.c across all panels in sync.',
    points: [
      'Filter trace logs by stage (LEX, YACC, SEM, BOARD, or ERR) and click any row to jump.',
      'Use PLAY, STEP, RESTART, and speed controls (0.5x to 4x) to replay captured events.',
      'Implemented: piece geometry, obstruction checks, captures, disambiguation, castling rights, promotion, turn order.',
      'Out of scope: check/pin legality (+ and # are parsed syntactically only), en passant, draw rules, and PGN [Tag] headers or {comments}.',
    ],
  },
];

const STAGE_BADGE: Record<TutorialLesson['stageTab'], string> = {
  lex: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  syntax: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
  semantic: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
};

const STAGE_LABEL: Record<TutorialLesson['stageTab'], string> = {
  lex: 'LEX',
  syntax: 'YACC',
  semantic: 'SEM',
};

interface TutorialModalProps {
  open: boolean;
  onClose: () => void;
  onTryExample: (
    pgn: string,
    filename: string,
    targetTab: 'lex' | 'syntax' | 'semantic'
  ) => void;
}

export function TutorialModal({ open, onClose, onTryExample }: TutorialModalProps) {
  const [lessonIndex, setLessonIndex] = useState<number>(0);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const lesson = LESSONS[lessonIndex];
  const isFirst = lessonIndex === 0;
  const isLast = lessonIndex === LESSONS.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-3xl flex-col border border-[#242c38] bg-[#0e1116] text-xs text-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#1e2530] bg-[#11151b] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-sky-400" />
            <span
              id="tutorial-modal-title"
              className="font-bold tracking-wider text-slate-100"
            >
              CHESS//CC // INTERACTIVE GUIDE
            </span>
            <span className="hidden border border-[#242c38] bg-[#0b0e13] px-1.5 py-0.5 text-[10px] text-slate-400 sm:inline">
              {lessonIndex + 1} / {LESSONS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1 border border-[#242c38] bg-[#141922] px-2 py-1 text-[10px] text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
          >
            <X className="h-3 w-3" />
            CLOSE
          </button>
        </div>

        {/* Step selector tabs */}
        <div className="flex overflow-x-auto border-b border-[#1e2530] bg-[#0b0e13]">
          {LESSONS.map((item, idx) => {
            const active = idx === lessonIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLessonIndex(idx)}
                className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 text-[10px] font-semibold tracking-wider transition-colors ${
                  active
                    ? 'border-b-emerald-400 bg-[#0e1116] text-emerald-200'
                    : 'border-b-transparent text-slate-400 hover:bg-[#11151b] hover:text-slate-200'
                }`}
              >
                <span>{item.step}</span>
                <span className={`border px-1 py-0.2 text-[9px] ${STAGE_BADGE[item.stageTab]}`}>
                  {STAGE_LABEL[item.stageTab]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold tracking-wide text-slate-100">
                {lesson.title}
              </h2>
              <span className={`border px-1.5 py-0.5 text-[10px] ${STAGE_BADGE[lesson.stageTab]}`}>
                TARGET TAB: {lesson.stageTab.toUpperCase()}
              </span>
            </div>
            <p className="leading-relaxed text-slate-300">{lesson.summary}</p>
          </div>

          {/* Key points */}
          <div className="space-y-1.5 border border-[#1e2530] bg-[#0b0e13] p-3">
            <div className="text-[10px] font-semibold tracking-wider text-slate-400">
              KEY CONCEPTS
            </div>
            <ul className="space-y-1.5 text-[11px] leading-relaxed text-slate-300">
              {lesson.points.map((pt, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-0.5 text-[10px] font-bold text-emerald-400">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Notation cheat sheet (lesson 01) */}
          {lesson.cheatSheet && (
            <div className="border border-[#1e2530] bg-[#0b0e13]">
              <div className="border-b border-[#1e2530] bg-[#11151b] px-3 py-1.5 text-[10px] font-semibold tracking-wider text-slate-400">
                SAN NOTATION CHEAT SHEET
              </div>
              <div className="grid divide-y divide-[#171c24] sm:grid-cols-2 sm:divide-x">
                {lesson.cheatSheet.map((row) => (
                  <div
                    key={row.syntax}
                    className="flex items-center justify-between gap-3 px-3 py-1.5 text-[11px]"
                  >
                    <code className="font-semibold text-emerald-300">{row.syntax}</code>
                    <span className="text-right text-slate-400">{row.meaning}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Example PGN preview */}
          <div className="border border-[#1e2530] bg-[#0b0e13]">
            <div className="flex items-center justify-between border-b border-[#1e2530] bg-[#11151b] px-3 py-1.5 text-[10px]">
              <span className="font-semibold tracking-wider text-slate-400">
                EXAMPLE INPUT // {lesson.filename}
              </span>
              <span className="text-slate-500">Executes real C/Flex/Bison compiler</span>
            </div>
            <pre className="m-0 overflow-x-auto px-3 py-2.5 font-mono text-[12px] leading-relaxed text-emerald-200">
              {lesson.pgn.trimEnd()}
            </pre>
          </div>
        </div>

        {/* Footer navigation */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1e2530] bg-[#11151b] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isFirst}
              onClick={() => setLessonIndex((i) => Math.max(0, i - 1))}
              className="flex items-center gap-1 border border-[#242c38] bg-[#141922] px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-slate-500 hover:text-white disabled:opacity-35"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              PREV
            </button>
            <button
              type="button"
              disabled={isLast}
              onClick={() => setLessonIndex((i) => Math.min(LESSONS.length - 1, i + 1))}
              className="flex items-center gap-1 border border-[#242c38] bg-[#141922] px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-slate-500 hover:text-white disabled:opacity-35"
            >
              NEXT
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onTryExample(lesson.pgn, lesson.filename, lesson.stageTab)}
            className="flex items-center gap-1.5 border border-emerald-500/50 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/25"
          >
            <Play className="h-3 w-3 fill-current" />
            TRY IN EDITOR
          </button>
        </div>
      </div>
    </div>
  );
}
