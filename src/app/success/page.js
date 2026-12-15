"use client";

import Link from "next/link";
import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDatabase } from "@/context/DatabaseContext";
import { supabase } from '@/lib/supabase';
import { CURRENCY, planItem, trackOnce } from '@/lib/analytics';
import { trackMetaPurchase } from '@/lib/meta-tracking.mjs';

const COPY = {
  en: {
    confirming: 'Confirming Payment', waiting: 'Please wait while we verify your payment...', issue: 'Payment Issue',
    issueText: "We couldn't verify your payment. If you believe this is an error, please contact us at folde.wedding@gmail.com.",
    retry: 'TRY AGAIN', validated: 'Payment Validated!', questionnaire: 'FILL OUT THE QUESTIONNAIRE →', dashboard: 'ACCESS MY DASHBOARD →',
    custom: (name, plan) => `Welcome ${name}! Your ${plan} order is confirmed. Please complete your customization questionnaire so we can start crafting your design.`,
    standard: 'Your order has been successfully confirmed. Welcome to FOLDÈ Design! You can now access your private dashboard to start personalizing your invitation.',
  },
  fr: {
    confirming: 'Confirmation du paiement', waiting: 'Veuillez patienter pendant la vérification de votre paiement…', issue: 'Problème de paiement',
    issueText: "Nous n’avons pas pu vérifier votre paiement. Si vous pensez qu’il s’agit d’une erreur, contactez-nous à folde.wedding@gmail.com.",
    retry: 'RÉESSAYER', validated: 'Paiement validé !', questionnaire: 'REMPLIR LE QUESTIONNAIRE →', dashboard: 'ACCÉDER À MON TABLEAU DE BORD →',
    custom: (name, plan) => `Bienvenue ${name} ! Votre commande ${plan} est confirmée. Remplissez maintenant votre questionnaire de personnalisation afin que nous puissions commencer votre création.`,
    standard: 'Votre commande est confirmée. Bienvenue chez FOLDÈ Design ! Vous pouvez maintenant accéder à votre tableau de bord privé et personnaliser entièrement votre faire-part.',
  },
  es: {
    confirming: 'Confirmando el pago', waiting: 'Espera mientras verificamos tu pago…', issue: 'Problema con el pago',
    issueText: 'No hemos podido verificar tu pago. Si crees que se trata de un error, escríbenos a folde.wedding@gmail.com.',
    retry: 'INTENTAR DE NUEVO', validated: '¡Pago confirmado!', questionnaire: 'COMPLETAR EL CUESTIONARIO →', dashboard: 'ACCEDER A MI PANEL →',
    custom: (name, plan) => `¡Bienvenido/a, ${name}! Tu pedido ${plan} está confirmado. Completa ahora el cuestionario de personalización para que podamos empezar a crear tu diseño.`,
    standard: 'Tu pedido se ha confirmado correctamente. ¡Te damos la bienvenida a FOLDÈ Design! Ya puedes acceder a tu panel privado y personalizar por completo tu invitación.',
  },
};

function SuccessContent({ locale }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { fetchOrders } = useDatabase();
  const copy = COPY[locale] || COPY.en;
  const localizedRoute = (path) => locale === 'en' ? path : `/${locale}${path}`;

  const [status, setStatus] = useState('verifying'); // 'verifying' | 'success' | 'error'
  const [orderData, setOrderData] = useState(null);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      setStatus('error');
      return;
    }

    const verifyAndCreateOrder = async () => {
      try {
        const { data: { session: authSession } } = await supabase.auth.getSession();
        if (!authSession) throw new Error('Please sign in to recover your order.');
        let savedPreview = {};
        try { savedPreview = JSON.parse(localStorage.getItem('pendingOrder') || '{}').previewData || {}; } catch {}
        // Verify payment and persist the order on the server.
        const res = await fetch('/api/verify-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authSession.access_token}` },
          body: JSON.stringify({ sessionId, details: savedPreview }),
        });

        const session = await res.json();

        if (session.status !== 'paid') {
          setStatus('error');
          return;
        }

        // 2. Get pending order from localStorage
        const pendingRaw = typeof window !== 'undefined' && localStorage.getItem('pendingOrder');
        let pending = null;
        if (pendingRaw) {
          try { pending = JSON.parse(pendingRaw); } catch (e) { }
        }

        // Use Stripe metadata as fallback if localStorage is empty
        const name = pending?.name || session.metadata?.name || '';
        const partnerName = pending?.partnerName || session.metadata?.partnerName || '';
        const email = session.metadata?.email || session.customerEmail || '';
        const theme = pending?.theme || session.metadata?.theme || 'bordeaux';
        const plan = pending?.plan || session.metadata?.plan || 'Standard';
        const planId = pending?.planId || plan.toLowerCase();
        const price = session.amountTotal / 100;
        if (!res.ok || !session.order?.slug) throw new Error('Order was not saved.');
        const orderSlug = session.order.slug;
        await fetchOrders();

        // 5. Clean up
        if (typeof window !== 'undefined') {
          localStorage.removeItem('pendingOrder');
        }

        // GA4 purchase, once per Stripe session (GA4 also dedupes on transaction_id).
        const item = planItem(planId);
        trackOnce(`purchase-${sessionId}`, 'purchase', {
          transaction_id: sessionId,
          value: Number.isFinite(price) ? price : item.price,
          currency: String(session.currency || CURRENCY).toUpperCase(),
          items: [{ ...item, price: Number.isFinite(price) ? price : item.price, quantity: 1 }],
        });
        trackMetaPurchase(session.metaPurchase);
        setOrderData({ name, partnerName, plan, planId, email, slug: orderSlug });
        setStatus('success');

      } catch (error) {
        console.error('Verification error:', error);
        setStatus('error');
      }
    };

    verifyAndCreateOrder();
  }, [searchParams]);

  // Loading / Verifying
  if (status === 'verifying') {
    return (
      <div style={{ backgroundColor: '#F5F0E8', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-body)', color: '#3D2B1F', padding: '2rem' }}>
        <div style={{ backgroundColor: '#fff', borderRadius: '24px', padding: '4rem 3rem', maxWidth: '500px', width: '100%', textAlign: 'center', boxShadow: '0 8px 32px rgba(0,0,0,0.04)', border: '1px solid rgba(0,0,0,0.06)' }}>
          <div style={{ width: '60px', height: '60px', borderRadius: '50%', border: '3px solid #f0ede9', borderTopColor: '#5C3A1E', margin: '0 auto 2rem', animation: 'spin 1s linear infinite' }}></div>
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
          <h1 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-heading)', color: '#3D2B1F', marginBottom: '0.5rem' }}>{copy.confirming}</h1>
          <p style={{ color: '#888', fontSize: '0.95rem' }}>{copy.waiting}</p>
        </div>
      </div>
    );
  }

  // Error
  if (status === 'error') {
    return (
      <div style={{ backgroundColor: '#F5F0E8', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-body)', color: '#3D2B1F', padding: '2rem' }}>
        <div style={{ backgroundColor: '#fff', borderRadius: '24px', padding: '4rem 3rem', maxWidth: '500px', width: '100%', textAlign: 'center', boxShadow: '0 8px 32px rgba(0,0,0,0.04)', border: '1px solid rgba(0,0,0,0.06)' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#dc2626', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', margin: '0 auto 2rem' }}>✕</div>
          <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)', color: '#3D2B1F', marginBottom: '1rem' }}>{copy.issue}</h1>
          <p style={{ color: '#666', fontSize: '1rem', lineHeight: 1.6, marginBottom: '2rem' }}>
            {copy.issueText}
          </p>
          <Link href={localizedRoute('/checkout')} style={{ display: 'inline-block', backgroundColor: '#5C3A1E', color: '#fff', padding: '1rem 2.5rem', borderRadius: '12px', fontWeight: 600, textDecoration: 'none', letterSpacing: '1px' }}>
            {copy.retry}
          </Link>
        </div>
      </div>
    );
  }

  // Success
  const isCustom = orderData?.planId === 'Custom' || orderData?.planId === 'custom';

  return (
    <div style={{ backgroundColor: '#F5F0E8', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-body)', color: '#3D2B1F', padding: '2rem' }}>
      <div style={{ backgroundColor: '#fff', borderRadius: '24px', padding: '4rem 3rem', maxWidth: '500px', width: '100%', textAlign: 'center', boxShadow: '0 8px 32px rgba(0,0,0,0.04)', border: '1px solid rgba(0,0,0,0.06)' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#5C3A1E', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', margin: '0 auto 2rem', boxShadow: '0 4px 12px rgba(92,58,30,0.2)' }}>
          ✓
        </div>
        <h1 style={{ fontSize: '2.2rem', fontFamily: 'var(--font-heading)', color: '#3D2B1F', marginBottom: '1rem' }}>{copy.validated}</h1>
        <p style={{ color: '#666', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '2.5rem' }}>
          {isCustom
            ? copy.custom(orderData?.name || '', orderData?.plan || '')
            : copy.standard
          }
        </p>
        <Link href={isCustom ? `${localizedRoute('/checkout')}?step=4&plan=${orderData?.planId}&slug=${orderData?.slug || ''}` : localizedRoute('/dashboard')} style={{ display: 'inline-block', width: '100%', backgroundColor: '#5C3A1E', color: '#fff', padding: '1rem', borderRadius: '12px', fontWeight: 600, textDecoration: 'none', transition: 'background 0.2s', letterSpacing: '1px' }}>
          {isCustom ? copy.questionnaire : copy.dashboard}
        </Link>
      </div>
    </div>
  );
}

export default function Success({ locale = 'en' }) {
  return (
    <Suspense fallback={
      <div style={{ backgroundColor: '#F5F0E8', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '60px', height: '60px', borderRadius: '50%', border: '3px solid #f0ede9', borderTopColor: '#5C3A1E', animation: 'spin 1s linear infinite' }}></div>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    }>
      <SuccessContent locale={locale} />
    </Suspense>
  );
}
