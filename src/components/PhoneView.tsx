import React, { useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  Loader2,
  Lock,
  MessageCircle,
  MessageSquare,
  Phone,
  PhoneCall,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import type { ContactItem, Language } from '../types';
import { composeSmsDraft } from '../utils/geminiClient';
import {
  buildOfflineSmsFallback,
  buildSmsHref,
  buildTelHref,
  buildWhatsAppHref,
  sanitizePhoneNumber,
} from '../utils/phoneHelpers';

interface PhoneViewProps {
  language: Language;
  contacts: ContactItem[];
  isOnline: boolean;
  onAddContact: (contact: { name: string; phone: string; note?: string }) => void;
  onUpdateContact: (id: string, patch: { name: string; phone: string; note?: string }) => void;
  onDeleteContact: (id: string) => void;
}

type ModalState =
  | { kind: 'none' }
  | { kind: 'call-confirm'; contact: ContactItem }
  | { kind: 'delete-confirm'; contact: ContactItem }
  | {
      kind: 'message';
      mode: 'sms' | 'whatsapp';
      contact: ContactItem;
    };

export const PhoneView: React.FC<PhoneViewProps> = ({
  language,
  contacts,
  isOnline,
  onAddContact,
  onUpdateContact,
  onDeleteContact,
}) => {
  const isRw = language === 'rw';

  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(contacts.length === 0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [modal, setModal] = useState<ModalState>({ kind: 'none' });

  // SMS / WhatsApp composer state
  const [aiPrompt, setAiPrompt] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [isDrafting, setIsDrafting] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [sendConfirmed, setSendConfirmed] = useState(false);

  const filteredContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.note && c.note.toLowerCase().includes(q))
    );
  }, [contacts, searchQuery]);

  const resetForm = () => {
    setEditingId(null);
    setNameInput('');
    setPhoneInput('');
    setNoteInput('');
    setFormError(null);
  };

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nameInput.trim();
    const cleanPhone = sanitizePhoneNumber(phoneInput);

    if (!cleanName) {
      setFormError(isRw ? 'Shyiramo izina ry’umuntu.' : 'Please enter a contact name.');
      return;
    }
    if (cleanPhone.length < 7) {
      setFormError(
        isRw
          ? 'Shyiramo numero ya telefoni yuzuye (urugero: 0788123456).'
          : 'Please enter a valid phone number.'
      );
      return;
    }

    if (editingId) {
      onUpdateContact(editingId, {
        name: cleanName,
        phone: cleanPhone,
        note: noteInput.trim() || undefined,
      });
    } else {
      onAddContact({
        name: cleanName,
        phone: cleanPhone,
        note: noteInput.trim() || undefined,
      });
    }
    resetForm();
    setShowAddForm(false);
  };

  const handleStartEdit = (c: ContactItem) => {
    setEditingId(c.id);
    setNameInput(c.name);
    setPhoneInput(c.phone);
    setNoteInput(c.note || '');
    setFormError(null);
    setShowAddForm(true);
  };

  const openMessageModal = (contact: ContactItem, mode: 'sms' | 'whatsapp') => {
    setAiPrompt('');
    setDraftBody('');
    setDraftError(null);
    setSendConfirmed(false);
    setModal({ kind: 'message', mode, contact });
  };

  const handleGenerateDraft = async (overridePrompt?: string) => {
    if (modal.kind !== 'message') return;
    const instruction = (overridePrompt ?? aiPrompt).trim();
    if (!instruction) {
      setDraftError(
        isRw
          ? 'Andika icyo ushaka kubwira umuntu (urugero: nzaza ejo).'
          : 'Describe what you want to say first.'
      );
      return;
    }

    setDraftError(null);
    setSendConfirmed(false);

    if (!isOnline) {
      // Offline fallback works locally without sending anything
      setDraftBody(buildOfflineSmsFallback(modal.contact.name, instruction, language));
      return;
    }

    setIsDrafting(true);
    try {
      const generated = await composeSmsDraft({
        recipientName: modal.contact.name,
        instruction,
        language,
      });
      setDraftBody(generated);
    } catch {
      setDraftBody(buildOfflineSmsFallback(modal.contact.name, instruction, language));
    } finally {
      setIsDrafting(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 pb-8">
      {/* Header & Privacy Shield */}
      <section className="surface-panel rounded-2xl p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-500/35 bg-blue-600/20 text-sky-400">
              <Phone className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm font-bold text-white sm:text-base">
                  {isRw ? 'Telefoni · Abantu, Guhamagara & SMS' : 'Phone · Contacts, Call & SMS'}
                </h1>
                <span className="rounded-md border border-emerald-500/40 bg-emerald-950/60 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                  OFFLINE
                </span>
              </div>
              <p className="text-[11px] text-[#8FA5CA]">
                {isRw
                  ? 'Numero zibikwa muri telefoni yawe gusa · Banza ubaze mbere yo guhamagara'
                  : 'Contacts saved locally only · Confirms before calling or sending'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (showAddForm) {
                resetForm();
                setShowAddForm(false);
              } else {
                resetForm();
                setShowAddForm(true);
              }
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-500"
          >
            {showAddForm ? <X className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
            <span>{showAddForm ? (isRw ? 'Funga' : 'Close') : isRw ? 'Ongeraho Umuntu' : 'Add Contact'}</span>
          </button>
        </div>

        {/* Security Assurance Strip */}
        <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-950/25 px-3 py-1.5 text-[11px] text-emerald-200/90">
          <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span>
            {isRw
              ? 'Umutekano: Numero ntizoherezwa hanze. AI ntisoma SMS cyangwa contacts za telefoni utabisabye.'
              : 'Privacy: Numbers stay offline on your device and are never uploaded.'}
          </span>
        </div>
      </section>

      {/* Add / Edit Contact Form */}
      {showAddForm && (
        <section className="surface-panel rounded-2xl border border-blue-500/40 p-3.5 sm:p-4">
          <h2 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-sky-300">
            <Plus className="h-3.5 w-3.5" />
            <span>
              {editingId
                ? isRw
                  ? 'Hindura Amakuru y’Umuntu'
                  : 'Edit Contact'
                : isRw
                ? 'Ongeraho Umuntu Mushya'
                : 'Add New Contact'}
            </span>
          </h2>
          <form onSubmit={handleSaveContact} className="space-y-2.5">
            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#9BB0D3]">
                  {isRw ? 'Izina (urugero: Mama)' : 'Name'}
                </label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder={isRw ? 'Izina...' : 'Contact name...'}
                  className="min-h-[38px] w-full rounded-xl border border-blue-900/60 bg-[#040914] px-3 text-xs text-white placeholder-[#6880AA] focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#9BB0D3]">
                  {isRw ? 'Numero ya Telefoni' : 'Phone Number'}
                </label>
                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="0788 000 000"
                  className="min-h-[38px] w-full rounded-xl border border-blue-900/60 bg-[#040914] px-3 font-mono text-xs text-white placeholder-[#6880AA] focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder={isRw ? 'Icyo ari cyo (ntibitegetswe, urugero: Mu rugo)' : 'Note (optional)'}
                className="min-h-[36px] w-full rounded-xl border border-blue-900/50 bg-[#040914] px-3 text-xs text-white placeholder-[#6880AA] focus:border-blue-500 focus:outline-none"
              />
            </div>

            {formError && <p className="text-xs text-red-300">{formError}</p>}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowAddForm(false);
                }}
                className="min-h-[36px] rounded-xl border border-blue-900/50 px-3 text-xs font-medium text-[#9BB0D3] hover:text-white"
              >
                {isRw ? 'Reka' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-500"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{editingId ? (isRw ? 'Bika Impinduka' : 'Save Changes') : isRw ? 'Bika Muri Telefoni' : 'Save Contact'}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search Bar & Contact List */}
      <section className="surface-panel rounded-2xl p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-sky-300">
            {isRw ? `Urutonde rw’Abantu (${contacts.length})` : `Contacts (${contacts.length})`}
          </p>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#6F86AE]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isRw ? 'Shakisha izina cyangwa numero...' : 'Search name or number...'}
              className="min-h-[36px] w-full rounded-xl border border-blue-900/60 bg-[#040914] pl-8 pr-3 text-xs text-white placeholder-[#6F86AE] focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {filteredContacts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-blue-900/50 bg-[#040914] py-7 px-4 text-center space-y-2">
            <PhoneCall className="mx-auto h-7 w-7 text-sky-400/50" />
            <p className="text-xs text-[#9BB0D3]">
              {contacts.length === 0
                ? isRw
                  ? 'Nta muntu urabika hano. Kanda "Ongeraho Umuntu" wandike izina na numero (urugero: Mama).'
                  : 'No contacts saved yet. Tap "Add Contact" to save someone locally.'
                : isRw
                ? 'Nta muntu uhuye n’ibyo washatse.'
                : 'No contacts match your search.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredContacts.map((contact) => (
              <div
                key={contact.id}
                className="flex flex-col gap-2.5 rounded-xl border border-blue-900/50 bg-[#060D1E] p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600/25 text-xs font-bold text-sky-300">
                      {contact.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-white sm:text-sm">
                        {contact.name}
                      </p>
                      <p className="font-mono text-[11px] text-sky-300">
                        {contact.phone}
                        {contact.note ? (
                          <span className="ml-1.5 font-sans text-[#8FA5CA]">· {contact.note}</span>
                        ) : null}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action buttons right next to each contact */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setModal({ kind: 'call-confirm', contact })}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-emerald-600 px-2.5 text-[11px] font-bold text-white hover:bg-emerald-500"
                  >
                    <PhoneCall className="h-3 w-3" />
                    <span>{isRw ? 'Hamagara' : 'Call'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openMessageModal(contact, 'sms')}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-blue-600 px-2.5 text-[11px] font-bold text-white hover:bg-blue-500"
                  >
                    <MessageSquare className="h-3 w-3" />
                    <span>SMS</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openMessageModal(contact, 'whatsapp')}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-950/60 px-2.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-900/60"
                  >
                    <MessageCircle className="h-3 w-3" />
                    <span>WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStartEdit(contact)}
                    aria-label={isRw ? 'Hindura' : 'Edit'}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-900/50 bg-[#040914] text-[#9BB0D3] hover:text-white"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setModal({ kind: 'delete-confirm', contact })}
                    aria-label={isRw ? 'Siba' : 'Delete'}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/30 bg-red-950/20 text-red-300 hover:bg-red-950/50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Voice/Chat Command Tip Card */}
      <section className="rounded-xl border border-blue-900/40 bg-[#050C1D] px-3.5 py-2.5 text-[11px] text-[#9BB0D3]">
        <p className="font-semibold text-sky-300">
          {isRw ? 'Uko wabibwira AI muri Chat:' : 'Quick Chat Commands:'}
        </p>
        <p className="mt-0.5">
          {isRw
            ? '“Hamagara Mama” cyangwa “Mwandikire Mama ko nzaza ejo” — AI irabanza ikubaze Yego/Oya mbere yo guhamagara cyangwa kohereza.'
            : '“Call Mama” or “Write SMS to Mama saying I will come tomorrow” — AI always asks confirmation first.'}
        </p>
      </section>

      {/* MODAL 1: CALL CONFIRMATION (Never dial without asking Dieudonne!) */}
      {modal.kind === 'call-confirm' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-emerald-500/40 bg-[#071124] p-4 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-300">
                <PhoneCall className="h-5 w-5" />
                <h3 className="text-sm font-bold text-white">
                  {isRw ? 'Emeza Guhamagara' : 'Confirm Phone Call'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModal({ kind: 'none' })}
                className="text-[#8FA5CA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs leading-relaxed text-[#D8E5F8]">
              {isRw
                ? `Dieudonne, ushaka guhamagara ${modal.contact.name}, ${modal.contact.phone}?`
                : `Dieudonne, do you want to call ${modal.contact.name}, ${modal.contact.phone}?`}
            </p>
            <p className="text-[11px] text-[#8FA5CA]">
              {isRw
                ? 'Hazafunguka dialer ya telefoni yawe, numero yanditse, wowe ukande guhamagara.'
                : 'Your phone dialer will open with the number pre-filled.'}
            </p>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setModal({ kind: 'none' })}
                className="min-h-[38px] rounded-xl border border-blue-900/60 px-4 text-xs font-semibold text-[#9BB0D3] hover:text-white"
              >
                {isRw ? 'Oya' : 'No'}
              </button>
              <a
                href={buildTelHref(modal.contact.phone)}
                onClick={() => setModal({ kind: 'none' })}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                <span>{isRw ? 'Yego, Hamagara' : 'Yes, Call'}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: DELETE CONTACT CONFIRMATION */}
      {modal.kind === 'delete-confirm' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-red-500/40 bg-[#071124] p-4 shadow-2xl space-y-3">
            <h3 className="text-sm font-bold text-white">
              {isRw ? 'Urabyemeza gusiba?' : 'Confirm Delete?'}
            </h3>
            <p className="text-xs text-[#D8E5F8]">
              {isRw
                ? `Ushaka gusiba ${modal.contact.name} (${modal.contact.phone}) ku rutonde rwawe?`
                : `Remove ${modal.contact.name} (${modal.contact.phone}) from your contacts?`}
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setModal({ kind: 'none' })}
                className="min-h-[36px] rounded-xl border border-blue-900/60 px-4 text-xs font-semibold text-[#9BB0D3]"
              >
                {isRw ? 'Oya' : 'No'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteContact(modal.contact.id);
                  setModal({ kind: 'none' });
                }}
                className="min-h-[36px] rounded-xl bg-red-600 px-4 text-xs font-bold text-white hover:bg-red-500"
              >
                {isRw ? 'Yego, Siba' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: SMS OR WHATSAPP COMPOSER WITH AI DRAFT + CONFIRMATION */}
      {modal.kind === 'message' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-blue-500/40 bg-[#071124] p-4 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-blue-900/40 pb-2.5">
              <div className="flex items-center gap-2">
                {modal.mode === 'sms' ? (
                  <MessageSquare className="h-4.5 w-4.5 text-sky-400" />
                ) : (
                  <MessageCircle className="h-4.5 w-4.5 text-emerald-400" />
                )}
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {modal.mode === 'sms'
                      ? isRw
                        ? `Andikira SMS: ${modal.contact.name}`
                        : `SMS to ${modal.contact.name}`
                      : isRw
                      ? `WhatsApp: ${modal.contact.name}`
                      : `WhatsApp to ${modal.contact.name}`}
                  </h3>
                  <p className="font-mono text-[10px] text-sky-300">{modal.contact.phone}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModal({ kind: 'none' })}
                className="text-[#8FA5CA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* AI Assistant Draft Prompt */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-sky-300">
                {isRw
                  ? 'Bwira AI icyo ushaka kumwandikira (urugero: ko nzaza ejo):'
                  : 'Tell AI what to write (e.g., I will come tomorrow):'}
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder={isRw ? 'Urugero: Mwandikire ko nzaza ejo...' : 'Write that I will arrive tomorrow...'}
                  className="min-h-[38px] min-w-0 flex-1 rounded-xl border border-blue-900/60 bg-[#040914] px-3 text-xs text-white placeholder-[#6880AA] focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={isDrafting}
                  onClick={() => void handleGenerateDraft()}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  {isDrafting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  <span>{isRw ? 'AI Andika' : 'AI Draft'}</span>
                </button>
              </div>

              {/* Quick Kinyarwanda chips */}
              <div className="flex flex-wrap gap-1">
                {[
                  'Mwandikire ko nzaza ejo',
                  'Mubaze amakuru ye niba ameze neza',
                  'Mubwire ko ndi mu nzira ndaje',
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setAiPrompt(sample);
                      void handleGenerateDraft(sample);
                    }}
                    className="rounded-lg border border-blue-900/40 bg-[#0A152C] px-2 py-1 text-[10px] text-sky-200 hover:border-blue-500/50"
                  >
                    {sample}
                  </button>
                ))}
              </div>
              {draftError && <p className="text-[11px] text-red-300">{draftError}</p>}
            </div>

            {/* Editable Message Body */}
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-[#C9D7F0]">
                {isRw ? 'Ubutumwa bwanditse (ushobora kubuhindura):' : 'Message text (editable):'}
              </label>
              <textarea
                rows={3}
                value={draftBody}
                onChange={(e) => {
                  setDraftBody(e.target.value);
                  setSendConfirmed(false);
                }}
                placeholder={
                  isRw
                    ? 'Andika cyangwa ukoreshe AI hejuru...'
                    : 'Type or generate with AI above...'
                }
                className="w-full rounded-xl border border-blue-900/60 bg-[#040914] p-2.5 text-xs text-white placeholder-[#6880AA] focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Carrier SIM Cost Warning for SMS */}
            {modal.mode === 'sms' && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-950/35 px-3 py-2 text-[11px] text-amber-200">
                <ShieldCheck className="h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  {isRw
                    ? 'Icyitonderwa: SMS yishyurwa na SIM yawe. Hazafunguka app ya SMS ya telefoni.'
                    : 'Note: SMS is billed by your SIM card. Your phone SMS app will open.'}
                </span>
              </div>
            )}

            {/* Confirmation before external launch */}
            {!sendConfirmed ? (
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setModal({ kind: 'none' })}
                  className="min-h-[38px] rounded-xl border border-blue-900/60 px-4 text-xs font-semibold text-[#9BB0D3]"
                >
                  {isRw ? 'Reka' : 'Cancel'}
                </button>
                <button
                  type="button"
                  disabled={!draftBody.trim()}
                  onClick={() => setSendConfirmed(true)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold text-white disabled:opacity-40 ${
                    modal.mode === 'sms'
                      ? 'bg-blue-600 hover:bg-blue-500'
                      : 'bg-emerald-600 hover:bg-emerald-500'
                  }`}
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>
                    {modal.mode === 'sms'
                      ? isRw
                        ? 'Ohereza SMS'
                        : 'Send SMS'
                      : isRw
                      ? 'Fungura WhatsApp'
                      : 'Open WhatsApp'}
                  </span>
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-sky-400/50 bg-[#0A1A38] p-3 space-y-2">
                <p className="text-xs font-semibold text-white">
                  {modal.mode === 'sms'
                    ? isRw
                      ? `Ushaka kohereza iyi SMS kuri ${modal.contact.name} (${modal.contact.phone})?`
                      : `Open SMS app to send to ${modal.contact.name}?`
                    : isRw
                    ? `Ushaka gufungura WhatsApp ya ${modal.contact.name} (${modal.contact.phone})?`
                    : `Open WhatsApp chat with ${modal.contact.name}?`}
                </p>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSendConfirmed(false)}
                    className="min-h-[34px] rounded-lg border border-blue-800 px-3 text-xs text-[#9BB0D3]"
                  >
                    {isRw ? 'Oya' : 'No'}
                  </button>
                  {modal.mode === 'sms' ? (
                    <a
                      href={buildSmsHref(modal.contact.phone, draftBody)}
                      onClick={() => setModal({ kind: 'none' })}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-bold text-white hover:bg-blue-500"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{isRw ? 'Yego, Fungura SMS' : 'Yes, Open SMS'}</span>
                    </a>
                  ) : (
                    <a
                      href={buildWhatsAppHref(modal.contact.phone, draftBody)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setModal({ kind: 'none' })}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-bold text-white hover:bg-emerald-500"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{isRw ? 'Yego, Fungura WhatsApp' : 'Yes, Open WhatsApp'}</span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
