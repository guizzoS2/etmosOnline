import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Creature } from '../../types';
import { tagSuggestions } from '../../types';
import { magicCardsData } from '../../lib/magicCardsData';
import { FiSave, FiX, FiChevronLeft } from 'react-icons/fi';
import {
  bestiaryInputClass,
  bestiaryLabelClass,
  bestiaryNestedClass,
  bestiaryPageClass,
  bestiaryPanelClass,
  bestiaryPrimaryBtnClass,
  bestiarySecondaryBtnClass,
  bestiarySelectClass,
  bestiaryTextareaClass,
  bestiaryTitleClass,
} from './bestiaryClasses';

export type CreatureFormValues = Omit<
  Creature,
  | 'id'
  | 'createdAt'
  | 'upvotes'
  | 'downvotes'
  | 'favoritedBy'
  | 'createdBy'
  | 'upvotedBy'
  | 'downvotedBy'
>;

export const emptyCreatureForm: CreatureFormValues = {
  nome: '',
  description: '',
  comportamento: '',
  complexidade: 'Regular',
  nivel: 1,
  tags: [],
  isPrivate: false,
  atributos: { alma: 1, corpo: 1, mente: 1 },
  limite_ferimento: 5,
  limite_estresse: 5,
  movimentacao: '',
  comunicacao: '',
  aptidoes: '',
  ataques: '',
  particulas: [],
};

type CreatureFormProps = {
  mode: 'create' | 'edit';
  initialValues: CreatureFormValues;
  initialCustomTags?: string;
  listPath: string;
  isSubmitting: boolean;
  onSubmit: (values: CreatureFormValues, customTags: string) => void;
};

export default function CreatureForm({
  mode,
  initialValues,
  initialCustomTags = '',
  listPath,
  isSubmitting,
  onSubmit,
}: CreatureFormProps) {
  const [creature, setCreature] = useState<CreatureFormValues>(initialValues);
  const [customTags, setCustomTags] = useState(initialCustomTags);
  const [hasMagicParticles, setHasMagicParticles] = useState(
    Boolean(initialValues.particulas?.length)
  );

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    const parsedValue = name === 'nivel' ? parseInt(value, 10) || 1 : value;
    setCreature((prev) => ({ ...prev, [name]: parsedValue }));
  };

  const handleAttributeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const intValue = Math.max(0, parseInt(value, 10) || 0);
    setCreature((prev) => {
      const newAtributos = { ...prev.atributos, [name]: intValue };
      return {
        ...prev,
        atributos: newAtributos,
        limite_ferimento: 4 + (name === 'corpo' ? intValue : prev.atributos.corpo),
        limite_estresse: 4 + (name === 'alma' ? intValue : prev.atributos.alma),
      };
    });
  };

  const handleTagChange = (tag: string) => {
    setCreature((prev) => {
      const newTags = prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag];
      return { ...prev, tags: newTags };
    });
  };

  const handleParticleToggle = (particleId: string) => {
    setCreature((prev) => {
      const newParticles = prev.particulas.includes(particleId)
        ? prev.particulas.filter((p) => p !== particleId)
        : [...prev.particulas, particleId];
      return { ...prev, particulas: newParticles };
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(
      {
        ...creature,
        particulas: hasMagicParticles ? creature.particulas : [],
      },
      customTags
    );
  };

  return (
    <div className={bestiaryPageClass}>
      <form onSubmit={handleSubmit}>
        <header className="sticky top-0 z-40 border-b border-lilac/20 bg-[#0D0B14] shadow-2xl">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                to={listPath}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-lilac/30 bg-[#1A1625] text-soft-white transition-colors hover:border-gold hover:text-gold"
                title="Voltar ao bestiário"
              >
                <FiChevronLeft size={20} />
              </Link>
              <div className="min-w-0">
                <p className="inter text-xs font-semibold uppercase tracking-wider text-lilac">
                  Bestiário
                </p>
                <h1 className="playfair-display truncate text-xl font-bold text-soft-white sm:text-2xl">
                  {mode === 'edit' ? 'Editar Criatura' : 'Nova Criatura'}
                </h1>
              </div>
            </div>
            <button type="submit" disabled={isSubmitting} className={bestiaryPrimaryBtnClass}>
              <FiSave />
              <span className="hidden sm:inline">
                {isSubmitting ? 'Salvando...' : 'Salvar'}
              </span>
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Basic data — top/left */}
            <div className="space-y-6 lg:col-span-7">
              <FormSection title="Dados básicos">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Nome" htmlFor="nome">
                    <input
                      id="nome"
                      name="nome"
                      value={creature.nome}
                      onChange={handleInputChange}
                      required
                      placeholder="Ex: Dragão do Pântano"
                      className={bestiaryInputClass}
                    />
                  </Field>
                  <Field label="Comportamento" htmlFor="comportamento">
                    <input
                      id="comportamento"
                      name="comportamento"
                      value={creature.comportamento}
                      onChange={handleInputChange}
                      placeholder="Ex: Agressivo, Territorial"
                      className={bestiaryInputClass}
                    />
                  </Field>
                  <Field label="Complexidade" htmlFor="complexidade">
                    <select
                      id="complexidade"
                      name="complexidade"
                      value={creature.complexidade}
                      onChange={handleInputChange}
                      className={bestiarySelectClass}
                    >
                      {['Trivial', 'Regular', 'Difícil', 'Complexa', 'Milagre'].map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Nível" htmlFor="nivel">
                    <select
                      id="nivel"
                      name="nivel"
                      value={String(creature.nivel)}
                      onChange={handleInputChange}
                      className={bestiarySelectClass}
                    >
                      {Array.from({ length: 6 }, (_, i) => String(i + 1)).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
                <Field label="Descrição" htmlFor="description">
                  <textarea
                    id="description"
                    name="description"
                    value={creature.description}
                    onChange={handleInputChange}
                    required
                    rows={4}
                    placeholder="Descrição geral da criatura..."
                    className={bestiaryTextareaClass}
                  />
                </Field>
              </FormSection>

              <FormSection title="Tags">
                <div className="flex flex-wrap gap-2">
                  {tagSuggestions.map((tag) => {
                    const checked = creature.tags.includes(tag);
                    return (
                      <label
                        key={tag}
                        className={`inter cursor-pointer rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
                          checked
                            ? 'border-gold/40 bg-lilac text-deep-purple'
                            : 'border-lilac/20 bg-[#0D0B14] text-gray-300 hover:border-lilac/40'
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={checked}
                          onChange={() => handleTagChange(tag)}
                        />
                        {tag}
                      </label>
                    );
                  })}
                </div>
                <Field label="Tags personalizadas" htmlFor="customTags">
                  <input
                    id="customTags"
                    value={customTags}
                    onChange={(e) => setCustomTags(e.target.value)}
                    placeholder="Separadas por vírgula"
                    className={bestiaryInputClass}
                  />
                </Field>
              </FormSection>

              <FormSection title="Privacidade">
                <div className={`${bestiaryNestedClass} flex items-center justify-between gap-4`}>
                  <div>
                    <p className="inter font-semibold text-soft-white">Criatura privada</p>
                    <p className="inter mt-1 text-sm text-gray-400">
                      Apenas você verá esta criatura no bestiário.
                    </p>
                  </div>
                  <ToggleSwitch
                    isEnabled={creature.isPrivate}
                    onToggle={() =>
                      setCreature((c) => ({ ...c, isPrivate: !c.isPrivate }))
                    }
                  />
                </div>
              </FormSection>
            </div>

            {/* Combat attrs — right */}
            <div className="space-y-6 lg:col-span-5">
              <FormSection title="Atributos de combate">
                <div className="grid grid-cols-3 gap-3">
                  {(['alma', 'corpo', 'mente'] as const).map((attr) => (
                    <div key={attr} className={bestiaryNestedClass}>
                      <label htmlFor={attr} className={bestiaryLabelClass}>
                        {attr}
                      </label>
                      <input
                        id={attr}
                        name={attr}
                        type="number"
                        value={creature.atributos[attr]}
                        onChange={handleAttributeChange}
                        className={`${bestiaryInputClass} text-center text-xl font-bold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
                      />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <LimitBox
                    label="Limite ferimento"
                    value={creature.limite_ferimento}
                    formula="4 + Corpo"
                  />
                  <LimitBox
                    label="Limite estresse"
                    value={creature.limite_estresse}
                    formula="4 + Alma"
                  />
                </div>
              </FormSection>
            </div>
          </div>

          <FormSection title="Perícias & combate">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Movimentação" htmlFor="movimentacao">
                <input
                  id="movimentacao"
                  name="movimentacao"
                  value={creature.movimentacao}
                  onChange={handleInputChange}
                  placeholder="Ex: Rápida e furtiva"
                  className={bestiaryInputClass}
                />
              </Field>
              <Field label="Comunicação" htmlFor="comunicacao">
                <input
                  id="comunicacao"
                  name="comunicacao"
                  value={creature.comunicacao}
                  onChange={handleInputChange}
                  placeholder="Ex: Uivos e gestos"
                  className={bestiaryInputClass}
                />
              </Field>
              <Field label="Aptidões" htmlFor="aptidoes">
                <textarea
                  id="aptidoes"
                  name="aptidoes"
                  value={creature.aptidoes}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Ex: Visão noturna, regeneração"
                  className={bestiaryTextareaClass}
                />
              </Field>
              <Field label="Ataques" htmlFor="ataques">
                <textarea
                  id="ataques"
                  name="ataques"
                  value={creature.ataques}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Ex: Garras, Presas, Investida"
                  className={bestiaryTextareaClass}
                />
              </Field>
            </div>
          </FormSection>

          <FormSection title="Lore & magia">
            <div className={`${bestiaryNestedClass} flex items-center justify-between gap-4`}>
              <p className="inter font-semibold text-soft-white">Possui partículas mágicas</p>
              <ToggleSwitch
                isEnabled={hasMagicParticles}
                onToggle={() => setHasMagicParticles((v) => !v)}
              />
            </div>

            {hasMagicParticles ? (
              <div className="mt-4 space-y-4">
                <ParticleGroup
                  title="Funções"
                  cards={magicCardsData.funcoes}
                  selected={creature.particulas}
                  onToggle={handleParticleToggle}
                />
                <ParticleGroup
                  title="Objetos"
                  cards={magicCardsData.objetos}
                  selected={creature.particulas}
                  onToggle={handleParticleToggle}
                />
                <ParticleGroup
                  title="Características"
                  cards={magicCardsData.caracteristicas}
                  selected={creature.particulas}
                  onToggle={handleParticleToggle}
                />
                <ParticleGroup
                  title="Complementos"
                  cards={magicCardsData.complementos}
                  selected={creature.particulas}
                  onToggle={handleParticleToggle}
                />
              </div>
            ) : null}
          </FormSection>

          <footer className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link to={listPath} className={bestiarySecondaryBtnClass}>
              <FiX /> Cancelar
            </Link>
            <button type="submit" disabled={isSubmitting} className={bestiaryPrimaryBtnClass}>
              <FiSave />
              {isSubmitting ? 'Salvando...' : 'Salvar Criatura'}
            </button>
          </footer>
        </main>
      </form>
    </div>
  );
}

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={bestiaryPanelClass}>
      <h2 className={`${bestiaryTitleClass} mb-5 border-b border-lilac/15 pb-3`}>{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className={bestiaryLabelClass}>
        {label}
      </label>
      {children}
    </div>
  );
}

function LimitBox({
  label,
  value,
  formula,
}: {
  label: string;
  value: number;
  formula: string;
}) {
  return (
    <div className={`${bestiaryNestedClass} text-center`}>
      <p className={bestiaryLabelClass}>{label}</p>
      <p className="playfair-display text-3xl font-bold text-soft-white">{value}</p>
      <p className="inter mt-1 text-xs text-gray-500">{formula}</p>
    </div>
  );
}

function ToggleSwitch({
  isEnabled,
  onToggle,
}: {
  isEnabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isEnabled}
      onClick={onToggle}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
        isEnabled
          ? 'border-gold/40 bg-lilac'
          : 'border-lilac/30 bg-[#0D0B14]'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-soft-white transition-transform ${
          isEnabled ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

function ParticleGroup({
  title,
  cards,
  selected,
  onToggle,
}: {
  title: string;
  cards: { id: string; name: string }[];
  selected: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <div className={bestiaryNestedClass}>
      <h4 className={`${bestiaryLabelClass} mb-3`}>{title}</h4>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {cards.map((card) => {
          const checked = selected.includes(card.id);
          return (
            <label
              key={card.id}
              className={`inter flex cursor-pointer items-center gap-2 rounded-lg border p-2 text-sm transition-colors ${
                checked
                  ? 'border-gold/40 bg-[#0D0B14] text-soft-white'
                  : 'border-lilac/15 bg-[#0D0B14] text-gray-300 hover:border-lilac/40'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(card.id)}
                className="h-4 w-4 rounded border-lilac/40 bg-[#0D0B14] text-gold focus:ring-gold"
              />
              {card.name}
            </label>
          );
        })}
      </div>
    </div>
  );
}
