import { useId, useMemo, useState } from 'react';
import { FiEye, FiEyeOff, FiMinus, FiPlus } from 'react-icons/fi';
import D6Icon from '../icons/D6Icon';
import { chatService } from '../../services/firestore';
import {
  ATTRIBUTE_LABELS,
  formatModifier,
  rollFor,
  rollMessage,
  type AttributeKey,
  type Roll,
  type RollSource,
} from './rolls';
import { useRollVisibility } from '../../hooks/useRollVisibility';
import { useRollChoice } from '../../hooks/useRollChoice';
import RollResultCard from './RollResultCard';

type RollComposerProps = {
  campaignId: string;
  userId: string;
  userName: string;
  isGM: boolean;
  gmId: string;
  sources: RollSource[];
  /**
   * Show the latest roll above the controls, with "Rolar de novo" (phone sheet,
   * header popover). The chat's own footer leaves this off: the roll lands right above it.
   */
  showResult?: boolean;
  /**
   * Read the result out to screen readers. Off where the chat log is on screen,
   * since the log already reads the new roll.
   */
  announceResult?: boolean;
};

type LastRoll = { roll: Roll; label: string; isPrivate: boolean; configKey: string };

const ATTRIBUTES: AttributeKey[] = ['alma', 'corpo', 'mente'];

const stepperBtnClass =
  'inline-flex h-11 w-11 shrink-0 items-center justify-center text-soft-white transition-colors hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-lilac';

/** Rolls 2d6 + attribute for a character, NPC or creature, straight into the campaign chat. */
export default function RollComposer({
  campaignId,
  userId,
  userName,
  isGM,
  gmId,
  sources,
  showResult = false,
  announceResult = true,
}: RollComposerProps) {
  const sourceFieldId = useId();
  // Remembered per campaign and shared with the other composer on the page.
  const [choice, setChoice] = useRollChoice(campaignId, userId);
  const attribute = choice.attribute;
  const [bonus, setBonus] = useState(0);
  const [lastRoll, setLastRoll] = useState<LastRoll | null>(null);
  // Shared with the character sheet, so both roll with the same choice.
  const [visibility, setVisibility] = useRollVisibility(campaignId, userId, isGM);
  const [failed, setFailed] = useState<Roll | null>(null);
  const [sending, setSending] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  // A remembered source can be gone (creature taken out of the campaign): fall back to the first.
  const source = sources.find((s) => s.id === choice.sourceId) ?? sources[0];

  const groups = useMemo(() => {
    const map = new Map<string, RollSource[]>();
    sources.forEach((s) => map.set(s.group, [...(map.get(s.group) ?? []), s]));
    return [...map.entries()];
  }, [sources]);

  if (!source) return null;

  const isFree = !source.atributos;
  const modifier = (source.atributos ? source.atributos[attribute] : 0) + bonus;
  const isPrivate = visibility === 'private';
  const visibilityLabel = isPrivate ? (isGM ? 'Secreta' : 'Só o Mestre') : 'Todos veem';
  const rollName = isFree ? 'Rolagem livre' : `${ATTRIBUTE_LABELS[attribute]} de ${source.name}`;
  const configKey = `${source.id}|${isFree ? '' : attribute}`;
  const sameAsLast = showResult && lastRoll?.configKey === configKey && bonus === 0;
  // A private setting is remembered between rolls, so the button says it out loud.
  const verb = `${sameAsLast ? 'Rolar de novo' : 'Rolar'}${isPrivate ? ' em segredo' : ''}`;

  const send = async (roll: Roll) => {
    setSending(true);
    setFailed(null);
    try {
      await chatService.sendMessage(
        campaignId,
        rollMessage(roll, { userId, userName, isGM, gmId, visibility })
      );
      if (announceResult) setAnnouncement(`${rollName}: ${roll.total}`);
      setLastRoll({
        roll,
        // Who sees it, as the roller reads it (matches the chat's badges).
        label: isPrivate ? (isGM ? 'Secreta · só você vê' : 'Só o Mestre vê') : 'Todos veem',
        isPrivate,
        configKey,
      });
    } catch (err) {
      console.error('Error sending roll to campaign chat:', err);
      setFailed(roll);
    } finally {
      setSending(false);
    }
  };

  const handleRoll = () => {
    const roll = rollFor(source, attribute, bonus);
    // A situational bonus is for one roll; the free roll's bonus is its whole modifier.
    if (!isFree) setBonus(0);
    void send(roll);
  };

  return (
    <section
      aria-label="Rolar dados"
      className={`space-y-2 p-3 lg:p-4 ${showResult ? '' : 'border-t border-white/10'}`}
    >
      {showResult && lastRoll ? (
        <div className="pb-2">
          <RollResultCard
            name={lastRoll.roll.source}
            attribute={lastRoll.roll.attribute}
            dice1={lastRoll.roll.dice1}
            dice2={lastRoll.roll.dice2}
            bonus={lastRoll.roll.bonus}
            total={lastRoll.roll.total}
            visibilityLabel={lastRoll.label}
            isPrivate={lastRoll.isPrivate}
          />
        </div>
      ) : null}
      <div className="flex items-center gap-2">
        <label htmlFor={sourceFieldId} className="sr-only">
          Rolar como
        </label>
        <select
          id={sourceFieldId}
          value={source.id}
          onChange={(e) => {
            setChoice({ ...choice, sourceId: e.target.value });
            setBonus(0);
          }}
          className="inter min-h-11 min-w-0 flex-1 rounded-lg border border-lilac/30 bg-[#0D0B14] px-3 text-sm text-soft-white focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
        >
          {groups.map(([group, items]) =>
            group === 'Livre' ? (
              items.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))
            ) : (
              <optgroup key={group} label={group}>
                {items.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </optgroup>
            )
          )}
        </select>
        <button
          type="button"
          onClick={() => setVisibility(isPrivate ? 'public' : 'private')}
          aria-label={`Visibilidade: ${visibilityLabel}. Trocar.`}
          className={`inter inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac ${
            isPrivate
              ? 'border-lilac/60 bg-lilac/10 text-lilac'
              : 'border-lilac/30 bg-[#0D0B14] text-soft-white hover:border-gold hover:text-gold'
          }`}
        >
          {isPrivate ? <FiEyeOff size={15} aria-hidden /> : <FiEye size={15} aria-hidden />}
          {visibilityLabel}
        </button>
      </div>

      {source.atributos ? (
        <div role="group" aria-label="Atributo" className="grid grid-cols-3 gap-1.5">
          {ATTRIBUTES.map((key) => {
            const selected = key === attribute;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={selected}
                onClick={() => setChoice({ sourceId: source.id, attribute: key })}
                className={`inter min-h-11 rounded-lg border px-1 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac ${
                  selected
                    ? 'border-gold bg-gold/10 font-semibold text-gold'
                    : 'border-lilac/25 bg-[#0D0B14] text-gray-300 hover:border-lilac/60 hover:text-soft-white'
                }`}
              >
                {ATTRIBUTE_LABELS[key]}{' '}
                <span className="tabular-nums">{formatModifier(source.atributos![key])}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="flex items-center gap-2">
        <div
          className="inline-flex shrink-0 items-center rounded-lg border border-lilac/30 bg-[#0D0B14]"
          role="group"
          aria-label={isFree ? 'Bônus' : 'Bônus extra'}
        >
          <span aria-hidden className="inter pl-2.5 text-xs text-gray-400">
            bônus
          </span>
          <button
            type="button"
            onClick={() => setBonus((b) => b - 1)}
            className={stepperBtnClass}
            aria-label="Diminuir bônus"
          >
            <FiMinus size={14} />
          </button>
          <span className="inter min-w-[2rem] text-center text-sm tabular-nums text-soft-white" aria-live="polite">
            {formatModifier(bonus)}
          </span>
          <button
            type="button"
            onClick={() => setBonus((b) => b + 1)}
            className={stepperBtnClass}
            aria-label="Aumentar bônus"
          >
            <FiPlus size={14} />
          </button>
        </div>
        <button
          type="button"
          onClick={handleRoll}
          disabled={sending}
          aria-label={`${verb} ${rollName}, 2d6${formatModifier(modifier)}`}
          className="inter inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-lg bg-gold px-3 text-sm font-semibold text-deep-purple transition-colors active:bg-gold/80 disabled:opacity-60 [@media(hover:hover)]:hover:bg-lilac focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac"
        >
          <D6Icon size={18} />
          <span className="truncate">
            {sending ? 'Rolando...' : verb}{' '}
            <span className="font-normal opacity-80">2d6{formatModifier(modifier)}</span>
          </span>
        </button>
      </div>

      {failed ? (
        <p role="alert" className="inter flex flex-wrap items-center gap-x-2 text-sm text-red-300">
          <span>
            {failed.total} em {failed.attribute} não chegou ao chat.
          </span>
          <button
            type="button"
            onClick={() => void send(failed)}
            className="min-h-11 font-semibold text-gold underline-offset-2 hover:underline"
          >
            Tentar de novo
          </button>
        </p>
      ) : null}

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
