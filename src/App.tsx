import * as React from 'react'

const DOWNLOAD_URL =
  'https://github.com/bhaveshka23/PrintDesk-frontend/releases/download/v1.0.1/PrintDesk.Setup.1.0.0.exe'

const FEATURES = [
  {
    title: 'WhatsApp Document Intake',
    description:
      'Connect your shop WhatsApp via QR code to automatically receive customer PDFs and images into your Incoming Documents queue.'
  },
  {
    title: 'Built-in PDF & Image Preview',
    description:
      'Preview documents inside PrintDesk with zoom, rotation, copies, paper size, and colour or black-and-white settings before printing.'
  },
  {
    title: 'Customer Management',
    description:
      'Create customer profiles, link incoming files to the right person at the counter, and keep every order organised.'
  },
  {
    title: 'Print Queue & History',
    description:
      'Track pending, printing, completed, failed, and cancelled jobs. Search past print records anytime by customer or date.'
  },
  {
    title: 'Local-First Document Storage',
    description:
      'Customer files and print metadata stay on your shop computer in a local SQLite database for fast access and privacy.'
  },
  {
    title: 'Multi-Printer Support',
    description:
      'Automatically detects Windows printers installed on your system and lets you save default printer and colour preferences.'
  }
]

const STEPS = [
  {
    num: '01',
    title: 'Receive',
    description:
      'Customers send PDFs or images to your WhatsApp, or you import files directly from your computer.'
  },
  {
    num: '02',
    title: 'Organise',
    description:
      'Assign documents to a customer, preview pages, and configure copies, paper size, and colour mode.'
  },
  {
    num: '03',
    title: 'Print',
    description:
      'Send jobs to your local printer and track every job in your Print Queue and Print History.'
  }
]

export default function App() {
  return (
    <div className="min-h-screen bg-white text-[#1c1c1c]">
      <header className="sticky top-0 z-20 border-b border-[#e5e5e5] bg-white">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-6">
          <a className="inline-flex items-center gap-2.5 text-[#1c1c1c]" href="#">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#1c1c1c] text-xs font-bold text-white">
              PD
            </span>
            <span className="text-base font-semibold tracking-tight">PrintDesk</span>
          </a>

          <nav className="hidden gap-7 text-[13px] font-medium text-[#555] sm:flex">
            <a className="hover:text-[#1c1c1c]" href="#features">
              Features
            </a>
            <a className="hover:text-[#1c1c1c]" href="#workflow">
              Workflow
            </a>
            <a className="hover:text-[#1c1c1c]" href="#pricing">
              Pricing
            </a>
          </nav>

          <a
            className="inline-flex items-center rounded-md border border-[#1c1c1c] bg-[#1c1c1c] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#333]"
            href={DOWNLOAD_URL}
          >
            Download for Windows
          </a>
        </div>
      </header>

      <main>
        <section className="py-20">
          <div className="mx-auto max-w-[1360px] px-6 text-center">
            <div className="mx-auto max-w-[780px]">
              <p className="mb-3.5 text-[11px] font-semibold tracking-[1.4px] text-[#666]">
                WINDOWS DESKTOP APPLICATION · VERSION 1.0.0
              </p>
              <h1 className="text-3xl font-semibold leading-tight tracking-tight text-[#1c1c1c] sm:text-[40px]">
                Receive, Organise, and Print Customer Documents in One Workspace.
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[#555]">
                Built for printing shops, photocopy centres, and cyber cafes. Stop searching through
                WhatsApp chats and folders—preview customer PDFs and images, assign customers, and
                manage your print queue from one desktop app.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <a
                  className="inline-flex items-center rounded-md border border-[#1c1c1c] bg-[#1c1c1c] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#333]"
                  href={DOWNLOAD_URL}
                >
                  Download PrintDesk App (.exe)
                </a>
                <a
                  className="inline-flex items-center rounded-md border border-[#d4d4d4] bg-white px-5 py-2.5 text-sm font-medium text-[#1c1c1c] transition-colors hover:bg-[#f5f5f5]"
                  href="#features"
                >
                  View Features
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="py-18">
          <div className="mx-auto max-w-[1360px] px-6">
            <div className="mb-9 text-center">
              <p className="mb-2 text-[11px] font-semibold tracking-[1.4px] text-[#666]">
                CORE FEATURES
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-[#1c1c1c]">
                Everything a Printing Shop Needs
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {FEATURES.map((feature) => (
                <article
                  className="rounded-lg border border-[#e5e5e5] bg-white p-6"
                  key={feature.title}
                >
                  <h3 className="mb-2 text-[15px] font-semibold text-[#1c1c1c]">
                    {feature.title}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-[#555]">{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="workflow" className="border-y border-[#e5e5e5] bg-[#f7f7f7] py-18">
          <div className="mx-auto max-w-[1360px] px-6">
            <div className="mb-9 text-center">
              <p className="mb-2 text-[11px] font-semibold tracking-[1.4px] text-[#666]">
                HOW IT WORKS
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-[#1c1c1c]">
                Simple 3-Step Counter Workflow
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {STEPS.map((step) => (
                <div className="rounded-lg border border-[#e5e5e5] bg-white p-6" key={step.num}>
                  <span className="mb-2.5 block text-xs font-semibold text-[#888]">{step.num}</span>
                  <h3 className="mb-2 text-base font-semibold text-[#1c1c1c]">{step.title}</h3>
                  <p className="text-[13px] leading-relaxed text-[#555]">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="py-18">
          <div className="mx-auto max-w-[1360px] px-6">
            <div className="flex flex-col items-center justify-center gap-6 rounded-lg border border-[#d4d4d4] p-10 text-center">
              <div>
                <p className="mb-2 text-[11px] font-semibold tracking-[1.4px] text-[#666]">
                  SIMPLE PRICING
                </p>
                <h2 className="mb-2 text-2xl font-semibold text-[#1c1c1c]">
                  Start with a 5-Day Free Trial
                </h2>
                <p className="mx-auto max-w-[560px] text-sm text-[#555]">
                  Full access to all PrintDesk features for 5 days. Continue for ₹400 per month per
                  shop with secure Razorpay checkout inside the app.
                </p>
              </div>
              <div className="shrink-0 text-center">
                <div className="mb-3 text-3xl font-bold text-[#1c1c1c]">
                  ₹400<span className="text-sm font-normal text-[#666]">/month</span>
                </div>
                <a
                  className="inline-flex items-center rounded-md border border-[#1c1c1c] bg-[#1c1c1c] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#333]"
                  href={DOWNLOAD_URL}
                >
                  Download PrintDesk App
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e5e5e5] py-6 text-xs text-[#666]">
        <div className="mx-auto flex max-w-[1360px] justify-between px-6">
          <span>PrintDesk — Smart Printing Shop Management</span>
          <span>Windows Desktop Application · v1.0.0</span>
        </div>
      </footer>
    </div>
  )
}
