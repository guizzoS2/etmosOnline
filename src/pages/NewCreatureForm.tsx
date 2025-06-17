import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { creatureService } from '../services/firestore';
import type { Creature } from '../types';
import { tagSuggestions } from '../types';
import { magicCardsData } from '../lib/magicCardsData';
import { FiSave, FiX, FiChevronLeft } from 'react-icons/fi';
import { FaTags, FaChartBar  } from 'react-icons/fa';
import { FaCircleInfo } from 'react-icons/fa6';
import { BsStars } from 'react-icons/bs';
import { GiHeartOrgan, GiBrain, GiSpinalCoil } from "react-icons/gi";
import { FaShieldAlt, FaExclamationTriangle, FaRunning, FaComments, FaTools, FaFistRaised, FaLock } from "react-icons/fa";


const emptyCreature: Omit<Creature, 'id' | 'createdAt' | 'upvotes' | 'downvotes' | 'favoritedBy' | 'createdBy' | 'upvotedBy' | 'downvotedBy'> = {
    nome: '',
    description: '',
    comportamento: '',
    complexidade: 'Média',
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

export default function NewCreatureForm() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const isEditMode = Boolean(id);
    
    const [creature, setCreature] = useState(emptyCreature);
    const [customTags, setCustomTags] = useState('');
    const [hasMagicParticles, setHasMagicParticles] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoading, setIsLoading] = useState(isEditMode);

    useEffect(() => {
        if (isEditMode && id) {
            setIsLoading(true);
            creatureService.getById(id).then(creatureData => {
                if (creatureData) {
                    if (creatureData.createdBy !== user?.id) {
                        alert("Você não tem permissão para editar esta criatura.");
                        navigate('/bestiary');
                        return;
                    }
                    setCreature(creatureData);
                    setHasMagicParticles(!!creatureData.particulas && creatureData.particulas.length > 0);
                    const predefined = creatureData.tags.filter(tag => tagSuggestions.includes(tag));
                    const custom = creatureData.tags.filter(tag => !tagSuggestions.includes(tag));
                    setCreature(c => ({...c, tags: predefined}));
                    setCustomTags(custom.join(', '));
                } else {
                    alert("Criatura não encontrada.");
                    navigate('/bestiary');
                }
                setIsLoading(false);
            });
        }
    }, [id, isEditMode, navigate, user?.id]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const parsedValue = name === 'nivel' ? parseInt(value, 10) || 1 : value;
        setCreature(prev => ({ ...prev, [name]: parsedValue }));
    };

    const handleAttributeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const intValue = Math.max(0, parseInt(value, 10) || 0);
        setCreature(prev => {
            const newAtributos = { ...prev.atributos, [name]: intValue };
            const newCreature = {
                ...prev,
                atributos: newAtributos,
                limite_ferimento: 4 + (name === 'corpo' ? intValue : prev.atributos.corpo),
                limite_estresse: 4 + (name === 'alma' ? intValue : prev.atributos.alma),
            };
            return newCreature;
        });
    };

    const handleTagChange = (tag: string) => {
        setCreature(prev => {
            const newTags = prev.tags.includes(tag)
                ? prev.tags.filter(t => t !== tag)
                : [...prev.tags, tag];
            return { ...prev, tags: newTags };
        });
    };

    const handleParticleToggle = (particleId: string) => {
        setCreature(prev => {
            const newParticles = prev.particulas.includes(particleId)
                ? prev.particulas.filter(p => p !== particleId)
                : [...prev.particulas, particleId];
            return { ...prev, particulas: newParticles };
        });
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            alert("Você precisa estar logado para salvar uma criatura.");
            return;
        }
        setIsSubmitting(true);
        
        const finalTags = [
            ...creature.tags,
            ...customTags.split(',').map(t => t.trim()).filter(t => t)
        ];

        const creatureDataForSubmit = {
            ...creature,
            tags: finalTags,
            particulas: hasMagicParticles ? creature.particulas : [],
        };

        try {
            if (isEditMode && id) {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { createdBy, createdAt, ...updateData } = creatureDataForSubmit as Creature;
                await creatureService.update(id, updateData);
                navigate(`/bestiary/${id}`);
            } else {
                const newCreatureData = {
                    ...creatureDataForSubmit,
                    createdBy: user.id,
                    upvotes: 0,
                    downvotes: 0,
                    favoritedBy: [],
                    upvotedBy: [],
                    downvotedBy: [],
                };
                const newCreatureId = await creatureService.create(newCreatureData);
                navigate(`/bestiary/${newCreatureId}`);
            }
        } catch (error) {
            console.error("Failed to save creature:", error);
            alert("Erro ao salvar criatura. Tente novamente.");
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return <div className="min-h-screen bg-[#0D0B14] flex items-center justify-center"><p className="text-white">Carregando formulário...</p></div>;
    }
    
    return (
        <div className="min-h-screen bg-[#0D0B14] text-gray-200 font-sans">
            <form onSubmit={handleSubmit}>
                {/* Header */}
                <header className="fixed w-full z-40 top-0 left-0 bg-[#0D0B14]/80 backdrop-blur-lg border-b border-white/10">
                    <div className="max-w-5xl mx-auto flex justify-between items-center p-4">
                        <div className="flex items-center gap-4">
                            <Link to="/bestiary" className="p-2 rounded-full hover:bg-white/10 transition-colors">
                                <FiChevronLeft className="text-gray-300" size={20} />
                            </Link>
                            <h1 className="text-xl font-bold text-white">{isEditMode ? 'Editar Criatura' : 'Criar Nova Criatura'}</h1>
                        </div>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-4 py-2 rounded-md bg-[#8A63D2] text-white font-semibold hover:bg-[#6a4ca6]  transition-colors flex items-center gap-2 disabled:bg-gray-600 disabled:cursor-not-allowed"
                        >
                            <FiSave />
                            {isSubmitting ? 'Salvando...' : 'Salvar Criatura'}
                        </button>
                    </div>
                </header>

                <main className="pt-24 pb-12">
                    <div className="max-w-5xl mx-auto px-4 space-y-8">

                        <FormSection icon={<FaLock />} title="Privacidade da Criatura">
                            <div className="flex items-center justify-between bg-[#231F32] p-4 rounded-lg">
                                <div>
                                    <span className="font-semibold text-gray-300">Criatura Privada</span>
                                    <p className="text-sm text-gray-400">Se ativado, apenas você poderá ver esta criatura no bestiário.</p>
                                </div>
                                <ToggleSwitch 
                                    isEnabled={creature.isPrivate} 
                                    onToggle={() => setCreature(c => ({...c, isPrivate: !c.isPrivate}))} 
                                />
                            </div>
                        </FormSection>

                        {/* Basic Info */}
                        <FormSection icon={<FaCircleInfo  />} title="Informações Básicas">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InputField name="nome" label="Nome" value={creature.nome} onChange={handleInputChange} placeholder="Ex: Dragão do Pântano" required />
                                <InputField name="comportamento" label="Comportamento" value={creature.comportamento} onChange={handleInputChange} placeholder="Ex: Agressivo, Territorial" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                               <SelectField name="complexidade" label="Complexidade Máxima" value={creature.complexidade} onChange={handleInputChange} options={['Trivial', 'Regular', 'Difícil', 'Complexa', 'Milagre']} />
                               <SelectField name="nivel" label="Nível" value={String(creature.nivel)} onChange={handleInputChange} options={Array.from({length: 6}, (_, i) => String(i + 1))} />
                            </div>
                            <div className="mt-6">
                                <TextAreaField name="description" label="Descrição" value={creature.description} onChange={handleInputChange} placeholder="Descrição geral da criatura..." required />
                            </div>
                        </FormSection>

                        {/* Tags */}
                        <FormSection icon={<FaTags  />} title="Tags">
                           <div>
                                <h4 className="font-semibold text-gray-400 mb-2">Tags Predefinidas</h4>
                                <div className="flex flex-wrap gap-x-6 gap-y-2">
                                    {tagSuggestions.map(tag => (
                                        <CheckboxField key={tag} label={tag} isChecked={creature.tags.includes(tag)} onChange={() => handleTagChange(tag)} />
                                    ))}
                                </div>
                           </div>
                           <div className="mt-4">
                                <InputField name="customTags" label="Tags Personalizadas" value={customTags} onChange={(e) => setCustomTags(e.target.value)} placeholder="Adicione tags separadas por vírgula" />
                           </div>
                        </FormSection>

                        {/* Attributes */}
                        <FormSection icon={<FaChartBar />} title="Atributos">
                             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <AttributeField icon={<GiSpinalCoil className="text-red-400" />} name="alma" label="Alma" value={creature.atributos.alma} onChange={handleAttributeChange} />
                                <AttributeField icon={<GiHeartOrgan className="text-blue-400" />} name="corpo" label="Corpo" value={creature.atributos.corpo} onChange={handleAttributeChange} />
                                <AttributeField icon={<GiBrain className="text-purple-400" />} name="mente" label="Mente" value={creature.atributos.mente} onChange={handleAttributeChange} />
                             </div>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 bg-[#231F32] p-4 rounded-lg">
                                <LimitDisplay icon={<FaShieldAlt />} label="Limite de Ferimento" value={creature.limite_ferimento} formula="(4 + Corpo)" />
                                <LimitDisplay icon={<FaExclamationTriangle />} label="Limite de Estresse" value={creature.limite_estresse} formula="(4 + Alma)" />
                             </div>
                        </FormSection>

                        {/* Other Info */}
                        <FormSection icon={<FaCircleInfo />} title="Outras Informações">
                             <div className="space-y-6">
                                <InputField icon={<FaRunning />} name="movimentacao" label="Movimentação" value={creature.movimentacao} onChange={handleInputChange} placeholder="Ex: Rápida e furtiva"/>
                                <InputField icon={<FaComments />} name="comunicacao" label="Comunicação" value={creature.comunicacao} onChange={handleInputChange} placeholder="Ex: Uivos e gestos"/>
                                <TextAreaField icon={<FaTools />} name="aptidoes" label="Aptidões" value={creature.aptidoes} onChange={handleInputChange} placeholder="Ex: Visão noturna, regeneração" />
                                <TextAreaField icon={<FaFistRaised />} name="ataques" label="Ataques" value={creature.ataques} onChange={handleInputChange} placeholder="Ex: Garras, Presas, Investida"/>
                             </div>
                        </FormSection>
                        
                        {/* Magic Particles */}
                        <FormSection icon={<BsStars />} title="Partículas Mágicas">
                            <div className="flex items-center justify-between bg-[#231F32] p-4 rounded-lg">
                                <span className="font-semibold text-gray-300">Possui Partículas Mágicas</span>
                                <ToggleSwitch isEnabled={hasMagicParticles} onToggle={() => setHasMagicParticles(!hasMagicParticles)} />
                            </div>

                            {hasMagicParticles && (
                                <div className="mt-6 space-y-4">
                                    <MagicParticleSelector
                                        title="Funções"
                                        cards={magicCardsData.funcoes}
                                        selectedCards={creature.particulas}
                                        onToggle={handleParticleToggle}
                                    />
                                    <MagicParticleSelector
                                        title="Objetos"
                                        cards={magicCardsData.objetos}
                                        selectedCards={creature.particulas}
                                        onToggle={handleParticleToggle}
                                    />
                                    <MagicParticleSelector
                                        title="Características"
                                        cards={magicCardsData.caracteristicas}
                                        selectedCards={creature.particulas}
                                        onToggle={handleParticleToggle}
                                    />
                                    <MagicParticleSelector
                                        title="Complementos"
                                        cards={magicCardsData.complementos}
                                        selectedCards={creature.particulas}
                                        onToggle={handleParticleToggle}
                                    />
                                </div>
                            )}
                        </FormSection>

                        {/* Footer Buttons */}
                        <footer className="flex items-center justify-end gap-4">
                            <button type="button" onClick={() => navigate('/bestiary')} className="px-6 py-3 rounded-lg bg-[#231F32] text-gray-300 font-bold hover:bg-[#3a334c] transition-colors flex items-center gap-2">
                                <FiX /> Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="px-6 py-3 rounded-lg bg-[#8A63D2] text-white font-semibold hover:bg-[#6a4ca6]  transition-colors flex items-center gap-2 disabled:bg-gray-600 disabled:cursor-not-allowed"
                            >
                                <FiSave /> {isSubmitting ? 'Salvando...' : 'Salvar Criatura'}
                            </button>
                        </footer>
                    </div>
                </main>
            </form>
        </div>
    );
}

// Reusable form field components
const FormSection: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="bg-[#1A1625] p-6 rounded-lg shadow-lg border border-white/10">
        <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
            <span className="text-gold">{icon}</span>
            <h2 className="text-xl font-bold text-gold playfair-display">{title}</h2>
        </div>
        <div className="space-y-4">{children}</div>
    </div>
);

interface InputFieldProps { label: string; name: string; type?: string; value: string | number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; required?: boolean; placeholder?: string; icon?: React.ReactNode; }
const InputField: React.FC<InputFieldProps> = ({ label, name, type = 'text', value, onChange, required = false, placeholder, icon }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-semibold text-gray-400 mb-2 flex items-center gap-2">
            {icon} {label}
        </label>
        <input id={name} name={name} type={type} value={value} onChange={onChange} required={required} placeholder={placeholder} className="w-full p-3 rounded-md bg-[#231F32] text-gray-200 border border-white/10 focus:outline-none focus:ring-2 focus:ring-lilac" />
    </div>
);

interface TextAreaFieldProps { label: string; name: string; value: string; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; required?: boolean; placeholder?: string; icon?: React.ReactNode; }
const TextAreaField: React.FC<TextAreaFieldProps> = ({ label, name, value, onChange, required = false, placeholder, icon }) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const adjustHeight = useCallback(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = `${textarea.scrollHeight}px`;
        }
    }, []);

    useEffect(() => {
        adjustHeight();
    }, [value, adjustHeight]);
    
    return (
        <div>
            <label htmlFor={name} className="block text-sm font-semibold text-gray-400 mb-2 flex items-center gap-2">
                {icon} {label}
            </label>
            <textarea
                ref={textareaRef}
                id={name}
                name={name}
                value={value}
                onChange={e => {
                    onChange(e);
                    adjustHeight();
                }}
                required={required}
                rows={3}
                placeholder={placeholder}
                className="w-full p-3 rounded-md bg-[#231F32] text-gray-200 border border-white/10 focus:outline-none focus:ring-2 focus:ring-lilac resize-none overflow-hidden"
            />
        </div>
    );
};

interface SelectFieldProps { label: string; name: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: string[]; }
const SelectField: React.FC<SelectFieldProps> = ({ label, name, value, onChange, options }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-semibold text-gray-400 mb-2">{label}</label>
        <select id={name} name={name} value={value} onChange={onChange} className="w-full p-3 rounded-md bg-[#231F32] text-gray-200 border border-white/10 focus:outline-none focus:ring-2 focus:ring-lilac" >
            {options.map(option => <option key={option} value={option}>{option}</option>)}
        </select>
    </div>
);

const CheckboxField: React.FC<{ label: string, isChecked: boolean, onChange: () => void }> = ({ label, isChecked, onChange }) => (
    <label className="flex items-center space-x-2 cursor-pointer">
        <input type="checkbox" checked={isChecked} onChange={onChange} className="h-4 w-4 rounded bg-white/20 text-cyan-500 border-gray-500 focus:ring-cyan-500" />
        <span className="text-gray-300">{label}</span>
    </label>
);

const AttributeField: React.FC<{ icon: React.ReactNode, label: string, name: string, value: number, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }> = ({ icon, label, name, value, onChange }) => (
    <div className="relative">
        <label htmlFor={name} className="block text-sm font-semibold text-gray-400 mb-2 flex items-center gap-2">
            {icon} {label}
        </label>
        <input id={name} name={name} type="number" value={value} onChange={onChange} className="w-full p-3 rounded-md bg-[#231F32] text-gray-200 border border-white/10 text-center text-xl font-bold focus:outline-none focus:ring-2 focus:ring-lilac [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
    </div>
);

const LimitDisplay: React.FC<{ icon: React.ReactNode, label: string, value: number, formula: string }> = ({ icon, label, value, formula }) => (
    <div className="text-center">
        <div className="flex items-center justify-center gap-2 text-sm font-semibold text-gray-400">
            {icon} {label}
        </div>
        <p className="text-3xl font-bold text-white mt-2">{value}</p>
        <p className="text-xs text-gray-500">{formula}</p>
    </div>
);

const ToggleSwitch: React.FC<{ isEnabled: boolean, onToggle: () => void }> = ({ isEnabled, onToggle }) => (
    <button type="button" onClick={onToggle} className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${isEnabled ? 'bg-cyan-500' : 'bg-gray-500'}`}>
        <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${isEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
);

const MagicParticleSelector: React.FC<{ title: string; cards: { id: string; name: string }[]; selectedCards: string[]; onToggle: (cardId: string) => void; }> = ({ title, cards, selectedCards, onToggle }) => (
    <div className="p-4 border border-white/10 rounded-lg">
      <h4 className="font-semibold text-gray-300 mb-3 text-md">{title}</h4>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {cards.map(card => (
          <CheckboxField key={card.id} label={card.name} isChecked={selectedCards.includes(card.id)} onChange={() => onToggle(card.id)} />
        ))}
      </div>
    </div>
); 