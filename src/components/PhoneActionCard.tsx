import React, { useState } from 'react';
import {
  Check,
  MessageCircle,
  MessageSquare,
  Phone,
  PhoneCall,
  Send,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import type { Language, PhoneActionData } from '../types';
import {
  buildSmsHref,
  buildTelHref,
  buildWhatsAppHref,
} from '../utils/phoneHelpers';

interface PhoneActionCardProps {
  data: PhoneActionData;
  language: Language;
  onOpenPhoneTab?: () => void;
}

export const PhoneActionCard: React.FC<PhoneActionCardProps> = ({
  data,
  language,
  onOpenPhoneTab,
}) => {
  const isRw = language === 'rw';
  const [messageText, setMessageText] = useState(data.draftText || '');
  const [dismissed, setDismissed] = useState(false);
  const [confirmSms, setConfirmSms] = useState(false);
  const [confirmWa, setConfirmWa] = useState(false);

  if (dismissed) {
    return (
      <div className="mt-2 rounded-xl border border-blue-900/40 bg-[#071021] px-3 py-2 text-xs text-[#8FA5CA]">
        {isRw ? 'Igikorwa cyahagaritswe nk’uko ubisabye.' : 'Action cancelled.'}
      </div>
    );
  }

  if (data.kind === 'not_found' || !data.phone) {
    return (
      <div className="mt-2 rounded-xl border border-amber-500/40 bg-[#0B1224] p-3 space-y-2">
        <div className="flex items-center gap-2 text-amber-300 text-xs font-bold">
          <Phone className="h-4 w-4" />
          <span>
            {isRw
              ? `Ntabwo nabonye "${data.contactName}" muri Telefoni yawe`
              : `"${data.contactName}" was not found in Contacts`}
          </span>
        </div>
        <p className="text-[11px] text-[#C9D7F0]">
          {isRw
            ? 'Kanda "Telefoni" wongereho izina na numero ye kugira ngo mbikubikire offline.'
            : 'Open Phone to add their name and number locally.'}
        </p>
        {onOpenPhoneTab && (
          <button
            type="button"
            onClick={onOpenPhoneTab}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>{isRw ? 'Fungura Telefoni' : 'Open Phone'}</span>
          </button>
        )}
      </div>
    );
  }

  if (data.kind === 'call') {
    return (
      <div className="mt-2 rounded-xl border border-emerald-500/40 bg-[#061321] p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold">
            <PhoneCall className="h-4 w-4" />
            <span>
              {isRw
                ? `Ushaka guhamagara ${data.contactName}, ${data.phone}?`
                : `Do you want to call ${data.contactName}, ${data.phone}?`}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={buildTelHref(data.phone)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-bold text-white hover:bg-emerald-500"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            <span>{isRw ? 'Yego, Hamagara' : 'Yes, Call'}</span>
          </a>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-blue-900/60 bg-[#040914] px-3.5 text-xs font-semibold text-[#9BB0D3] hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
            <span>{isRw ? 'Oya' : 'No'}</span>
          </button>
        </div>
      </div>
    );
  }

  // SMS or WhatsApp draft card with editable message + SIM warning + confirmation
  return (
    <div className="mt-2 rounded-xl border border-blue-500/40 bg-[#061024] p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
          {data.kind === 'whatsapp' ? (
            <MessageCircle className="h-4 w-4 text-emerald-400" />
          ) : (
            <MessageSquare className="h-4 w-4 text-sky-400" />
          )}
          <span>
            {data.kind === 'whatsapp'
              ? `WhatsApp → ${data.contactName} (${data.phone})`
              : `SMS → ${data.contactName} (${data.phone})`}
          </span>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-[10px] font-medium text-[#8FA5CA]">
          {isRw ? 'Ubutumwa bwateguwe (ushobora kubuhindura):' : 'Prepared message (editable):'}
        </label>
        <textarea
          rows={3}
          value={messageText}
          onChange={(e) => {
            setMessageText(e.target.value);
            setConfirmSms(false);
            setConfirmWa(false);
          }}
          className="w-full rounded-xl border border-blue-900/60 bg-[#040914] p-2.5 text-xs text-white focus:border-blue-500 focus:outline-none"
        />
      </div>

      {data.kind === 'sms' && (
        <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-950/30 px-2.5 py-1.5 text-[11px] text-amber-200">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-amber-400" />
          <span>
            {isRw ? 'SMS yishyurwa na SIM yawe.' : 'SMS is billed by your SIM card.'}
          </span>
        </div>
      )}

      {!confirmSms && !confirmWa ? (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!messageText.trim()}
            onClick={() => (data.kind === 'whatsapp' ? setConfirmWa(true) : setConfirmSms(true))}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold text-white disabled:opacity-40 ${
              data.kind === 'whatsapp'
                ? 'bg-emerald-600 hover:bg-emerald-500'
                : 'bg-blue-600 hover:bg-blue-500'
            }`}
          >
            <Send className="h-3.5 w-3.5" />
            <span>
              {data.kind === 'whatsapp'
                ? isRw
                  ? 'Fungura WhatsApp'
                  : 'Open WhatsApp'
                : isRw
                ? 'Ohereza SMS'
                : 'Send SMS'}
            </span>
          </button>

          {data.kind === 'sms' && (
            <button
              type="button"
              disabled={!messageText.trim()}
              onClick={() => setConfirmWa(true)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-3 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/50 disabled:opacity-40"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="inline-flex min-h-[34px] items-center rounded-lg border border-blue-900/60 px-3 text-xs text-[#9BB0D3] hover:text-white"
          >
            {isRw ? 'Oya' : 'Cancel'}
          </button>
        </div>
      ) : (
        <div className="rounded-lg border border-sky-400/40 bg-[#091833] p-2.5 space-y-2">
          <p className="text-xs font-semibold text-white">
            {confirmSms
              ? isRw
                ? `Uremeza kohereza iyi SMS kuri ${data.contactName} (${data.phone})?`
                : `Open SMS app for ${data.contactName}?`
              : isRw
              ? `Uremeza gufungura WhatsApp ya ${data.contactName} (${data.phone})?`
              : `Open WhatsApp for ${data.contactName}?`}
          </p>
          <div className="flex items-center gap-2">
            {confirmSms ? (
              <a
                href={buildSmsHref(data.phone, messageText)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-bold text-white hover:bg-blue-500"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{isRw ? 'Yego, Fungura SMS' : 'Yes, Open SMS'}</span>
              </a>
            ) : (
              <a
                href={buildWhatsAppHref(data.phone, messageText)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{isRw ? 'Yego, Fungura WhatsApp' : 'Yes, Open WhatsApp'}</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setConfirmSms(false);
                setConfirmWa(false);
              }}
              className="min-h-[34px] rounded-lg border border-blue-800 px-3 text-xs text-[#9BB0D3]"
            >
              {isRw ? 'Oya' : 'No'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
