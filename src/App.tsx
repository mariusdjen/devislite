import './App.css'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import { useMemo, useRef, useState } from 'react'
import SignatureCanvas from 'react-signature-canvas'

type QuoteItem = {
  label: string
  details: string
  quantity: number
  unit: string
  unitPrice: number
  vat: number
}

const currency = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
})

function App() {
  const previewRef = useRef<HTMLDivElement>(null)
  const signatureRef = useRef<SignatureCanvas | null>(null)

  const [company, setCompany] = useState({
    name: 'Atelier Slate',
    email: 'contact@atelier-slate.fr',
    phone: '06 12 34 56 78',
    address: '42 rue des Designers, 75000 Paris',
    website: 'atelier-slate.fr',
  })

  const [client, setClient] = useState({
    company: 'Client SAS',
    contact: 'Prénom Nom',
    email: 'client@email.fr',
    phone: '07 12 34 56 78',
    address: '10 avenue des Champs, 75008 Paris',
  })

  const [quote, setQuote] = useState({
    number: 'DV-2026-001',
    object: 'Design + front sur-mesure',
    date: new Date().toISOString().slice(0, 10),
    validity: '30 jours',
  })

  const [items, setItems] = useState<QuoteItem[]>([
    {
      label: 'Atelier créatif',
      details: '2 ateliers de co-conception (3h) avec livrable synthèse',
      quantity: 2,
      unit: 'atelier',
      unitPrice: 650,
      vat: 20,
    },
    {
      label: 'Développement front',
      details: 'Mise en page React + Tailwind, export PDF A4 et signature',
      quantity: 3,
      unit: 'jour',
      unitPrice: 720,
      vat: 20,
    },
  ])

  const [conditions, setConditions] = useState(
    'Acompte 30% à la signature, solde à 30 jours. Devis valable 30 jours. Les délais sont confirmés après validation du brief.',
  )
  const [footerNote, setFooterNote] = useState(
    'Tarifs exprimés en EUR HT. TVA selon taux en vigueur. Les ajustements mineurs post-livraison sont inclus (7 jours).',
  )
  const [signatureData, setSignatureData] = useState<string>('')

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
    const vatTotal = items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice * (item.vat / 100),
      0,
    )
    return { subtotal, vatTotal, total: subtotal + vatTotal }
  }, [items])

  const handleItemChange = (index: number, key: keyof QuoteItem, value: string | number) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    )
  }

  const addItem = () =>
    setItems((prev) => [
      ...prev,
      { label: 'Nouvelle ligne', details: '', quantity: 1, unit: 'u', unitPrice: 0, vat: 20 },
    ])

  const removeItem = (index: number) => setItems((prev) => prev.filter((_, i) => i !== index))

  const clearSignature = () => {
    signatureRef.current?.clear()
    setSignatureData('')
  }

  const handleSignatureEnd = () => {
    const data = signatureRef.current?.getTrimmedCanvas().toDataURL('image/png')
    if (data) setSignatureData(data)
  }

  const downloadPdf = async () => {
    if (!previewRef.current) return

    const canvas = await html2canvas(previewRef.current, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
    })

    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF('p', 'pt', 'a4')
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = pdf.internal.pageSize.getHeight()

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
    pdf.save(`${quote.number || 'devis'}.pdf`)
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50">
      <div className="glow" />
      <div className="glow glow-right" />

      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-10">
        <header className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white/90 px-6 py-5 shadow-[0_25px_60px_-35px_rgba(0,0,0,0.25)] backdrop-blur">
          <div className="flex items-center justify-between">
      <div>
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/80">Devis</p>
              <h1 className="mt-1 text-2xl font-semibold text-slate-900">
                Générateur de devis PDF A4 • Slate UI
              </h1>
            </div>
            <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 shadow-sm">
              <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              Prévisualisation en temps réel
            </div>
          </div>
          <p className="max-w-4xl text-sm text-slate-600">
            Renseignez les informations, ajoutez vos lignes, signez puis téléchargez le PDF en un
            clic. La page respecte le format A4 et adopte une palette slate / neutral inspirée de
            shadcn-ui.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(360px,420px)_1fr]">
          <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.2)] backdrop-blur">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Informations</h2>
              <button
                onClick={downloadPdf}
                className="rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:shadow-cyan-400/30"
              >
                Télécharger le PDF
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white/90 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Client
                  <span className="h-px flex-1 bg-slate-200" />
                </div>
                <div className="mt-3 grid grid-cols-1 gap-3">
                  <input
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
                    placeholder="Entreprise / Client"
                    value={client.company}
                    onChange={(e) => setClient({ ...client, company: e.target.value })}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
                      placeholder="Nom / Contact"
                      value={client.contact}
                      onChange={(e) => setClient({ ...client, contact: e.target.value })}
                    />
                    <input
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
                      placeholder="Téléphone"
                      value={client.phone}
                      onChange={(e) => setClient({ ...client, phone: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
                      placeholder="Email"
                      value={client.email}
                      onChange={(e) => setClient({ ...client, email: e.target.value })}
                    />
                    <input
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
                      placeholder="Adresse"
                      value={client.address}
                      onChange={(e) => setClient({ ...client, address: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white/90 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Société
                  <span className="h-px flex-1 bg-slate-200" />
                </div>
                <div className="mt-3 grid grid-cols-1 gap-3">
                  <input
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
                    placeholder="Nom de l'entreprise"
                    value={company.name}
                    onChange={(e) => setCompany({ ...company, name: e.target.value })}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
                      placeholder="Email"
                      value={company.email}
                      onChange={(e) => setCompany({ ...company, email: e.target.value })}
                    />
                    <input
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
                      placeholder="Téléphone"
                      value={company.phone}
                      onChange={(e) => setCompany({ ...company, phone: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
                      placeholder="Adresse"
                      value={company.address}
                      onChange={(e) => setCompany({ ...company, address: e.target.value })}
                    />
                    <input
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
                      placeholder="Site web"
                      value={company.website}
                      onChange={(e) => setCompany({ ...company, website: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Devis
                  <span className="h-px flex-1 bg-slate-800" />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <input
                    className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                    placeholder="N° de devis"
                    value={quote.number}
                    onChange={(e) => setQuote({ ...quote, number: e.target.value })}
                  />
                  <input
                    type="date"
                    className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                    value={quote.date}
                    onChange={(e) => setQuote({ ...quote, date: e.target.value })}
                  />
                  <input
                    className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                    placeholder="Objet"
                    value={quote.object}
                    onChange={(e) => setQuote({ ...quote, object: e.target.value })}
                  />
                  <input
                    className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                    placeholder="Validité (ex: 30 jours)"
                    value={quote.validity}
                    onChange={(e) => setQuote({ ...quote, validity: e.target.value })}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Lignes du devis
                    <span className="h-px w-12 bg-slate-800" />
                  </div>
                  <button
                    onClick={addItem}
                    className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:border-cyan-400/60 hover:bg-cyan-500/15"
                  >
                    + Ajouter une ligne
                  </button>
                </div>

                <div className="mt-3 flex flex-col gap-3">
                  {items.map((item, index) => (
                    <div
                      key={index}
                      className="rounded-lg border border-slate-800 bg-slate-900/90 p-3 shadow-inner shadow-slate-900/40"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <input
                          className="w-full rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                          value={item.label}
                          onChange={(e) => handleItemChange(index, 'label', e.target.value)}
                        />
                        <button
                          onClick={() => removeItem(index)}
                          className="rounded-md border border-red-500/30 bg-red-500/10 px-2 py-1 text-xs font-semibold text-red-200 transition hover:border-red-400/60 hover:bg-red-500/15"
                        >
                          Suppr.
                        </button>
                      </div>
                      <textarea
                        className="mt-2 w-full rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                        placeholder="Description"
                        value={item.details}
                        onChange={(e) => handleItemChange(index, 'details', e.target.value)}
                        rows={2}
                      />
                      <div className="mt-2 grid grid-cols-4 gap-2">
                        <input
                          type="number"
                          min={0}
                          className="rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                          value={item.quantity}
                          onChange={(e) =>
                            handleItemChange(index, 'quantity', Number(e.target.value) || 0)
                          }
                        />
                        <input
                          className="rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                          value={item.unit}
                          onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                        />
                        <input
                          type="number"
                          min={0}
                          className="rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                          value={item.unitPrice}
                          onChange={(e) =>
                            handleItemChange(index, 'unitPrice', Number(e.target.value) || 0)
                          }
                        />
                        <input
                          type="number"
                          min={0}
                          className="rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                          value={item.vat}
                          onChange={(e) => handleItemChange(index, 'vat', Number(e.target.value) || 0)}
                        />
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        {currency.format(item.quantity * item.unitPrice)} HT • TVA {item.vat}% :
                        {currency.format(item.quantity * item.unitPrice * (item.vat / 100))}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Mentions & signature
                  <span className="h-px flex-1 bg-slate-800" />
                </div>
                <textarea
                  className="mt-3 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                  rows={3}
                  value={conditions}
                  onChange={(e) => setConditions(e.target.value)}
                  placeholder="Conditions / mentions légales"
                />
                <textarea
                  className="mt-3 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                  rows={2}
                  value={footerNote}
                  onChange={(e) => setFooterNote(e.target.value)}
                  placeholder="Note de pied de page"
                />
                <div className="mt-4 space-y-2">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Signature</p>
                  <div className="overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
                    <SignatureCanvas
                      ref={(ref) => {
                        signatureRef.current = ref
                      }}
                      onEnd={handleSignatureEnd}
                      penColor="#0ea5e9"
                      canvasProps={{
                        width: 360,
                        height: 160,
                        className: 'bg-slate-950/30',
                      }}
                    />
      </div>
                  <div className="flex gap-2">
                    <button
                      onClick={clearSignature}
                      className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-slate-700"
                    >
                      Effacer
                    </button>
                    <button
                      onClick={downloadPdf}
                      className="rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-3 py-2 text-xs font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:shadow-cyan-400/30"
                    >
                      Télécharger avec signature
        </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="flex justify-center">
            <div
              ref={previewRef}
              className="relative w-[794px] min-h-[1123px] overflow-hidden rounded-2xl bg-white text-slate-900 shadow-sheet"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(14,165,233,0.08),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(37,99,235,0.08),transparent_25%)]" />
              <div className="relative flex flex-col gap-8 p-10">
                <div className="flex items-start justify-between gap-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-sm font-semibold text-white shadow-lg shadow-slate-900/20">
                      {company.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{company.name}</p>
                      <p className="text-xs text-slate-500">{company.address}</p>
                      <p className="text-xs text-slate-500">
                        {company.email} • {company.phone}
                      </p>
                      <p className="text-xs text-slate-500">{company.website}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] uppercase tracking-[0.25em] text-slate-500">
                      Devis
                    </p>
                    <p className="text-2xl font-semibold text-slate-900">{quote.number}</p>
                    <p className="text-sm text-slate-600">
                      {quote.date} • Valide {quote.validity}
                    </p>
                    <p className="mt-2 rounded-full bg-slate-900 text-xs font-semibold text-white inline-flex px-3 py-1">
                      {quote.object}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 rounded-xl border border-slate-200 bg-white/60 p-5">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">
                      Destinataire
                    </p>
                    <p className="mt-1 text-base font-semibold text-slate-900">{client.company}</p>
                    <p className="text-sm text-slate-600">{client.contact}</p>
                    <p className="text-sm text-slate-600">{client.email}</p>
                    <p className="text-sm text-slate-600">{client.phone}</p>
                    <p className="text-sm text-slate-600">{client.address}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">
                      Récapitulatif
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {items.length} ligne{items.length > 1 ? 's' : ''} • format A4 prêt à signer
                    </p>
                    <p className="text-sm text-slate-600">Conditions : {quote.validity}</p>
                  </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white/60">
                  <div className="grid grid-cols-6 border-b border-slate-200 bg-slate-50 px-4 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-slate-600">
                    <span className="col-span-2">Désignation</span>
                    <span>Description</span>
                    <span className="text-right">Qté</span>
                    <span className="text-right">PU HT</span>
                    <span className="text-right">Montant</span>
                  </div>
                  <div className="divide-y divide-slate-200">
                    {items.map((item, index) => (
                      <div key={index} className="grid grid-cols-6 px-4 py-4 text-sm text-slate-700">
                        <div className="col-span-2 font-semibold text-slate-900">{item.label}</div>
                        <div className="pr-4 text-slate-600">{item.details}</div>
                        <div className="text-right">{item.quantity} {item.unit}</div>
                        <div className="text-right">{currency.format(item.unitPrice)}</div>
                        <div className="text-right font-semibold text-slate-900">
                          {currency.format(item.quantity * item.unitPrice)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-[1.2fr_0.8fr]">
                  <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">
                      Conditions
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">{conditions}</p>
                  </div>
                  <div className="space-y-2 rounded-xl border border-slate-200 bg-white/70 p-4">
                    <div className="flex items-center justify-between text-sm text-slate-600">
                      <span>Sous-total HT</span>
                      <span className="font-semibold text-slate-900">
                        {currency.format(totals.subtotal)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-slate-600">
                      <span>TVA totale</span>
                      <span className="font-semibold text-slate-900">
                        {currency.format(totals.vatTotal)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white">
                      <span>Total TTC</span>
                      <span>{currency.format(totals.total)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">
                      Signature
                    </p>
                    <div className="flex h-24 w-48 items-center justify-center rounded-md border border-dashed border-slate-300 bg-white/70">
                      {signatureData ? (
                        <img src={signatureData} className="max-h-20 max-w-[170px]" alt="Signature" />
                      ) : (
                        <span className="text-xs text-slate-500">Ajoutez votre signature</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right text-xs text-slate-500">{footerNote}</div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default App
