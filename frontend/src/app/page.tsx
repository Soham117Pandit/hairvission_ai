"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, Camera, Brain, Scissors, ArrowRight, CheckCircle, Star, ChevronDown, Zap, Shield } from "lucide-react";

const fu = { hidden:{opacity:0,y:30}, show:(i=0)=>({opacity:1,y:0,transition:{delay:i*0.1,duration:0.6}}) };

const FEATURES = [
  { icon:Camera,  title:"4-Angle Upload",      desc:"Front, left, right, and back photos give AI a complete 360° profile of your face and hair." },
  { icon:Brain,   title:"Face Shape AI",        desc:"MediaPipe 468-point landmark detection identifies oval, round, square, rectangle, diamond, or heart." },
  { icon:Scissors,title:"Top 10 Hairstyles",   desc:"Personalized rankings scored on suitability for your face, maintenance ease, and current trends." },
  { icon:Zap,     title:"Hair Analysis",        desc:"Density, texture, thickness, and color analysis gives more accurate recommendations." },
  { icon:Shield,  title:"Private & Secure",     desc:"Images stored on your own Cloudinary account. We never share your photos with anyone." },
  { icon:Star,    title:"Save Favourites",      desc:"Keep a history of all analyses and save your favourite looks to revisit anytime." },
];

const STEPS = [
  { n:"01", title:"Upload 4 Photos",       desc:"Take front, left, right and back shots in good natural lighting." },
  { n:"02", title:"AI Analyses Your Face", desc:"MediaPipe detects face shape, landmarks, beard presence, glasses." },
  { n:"03", title:"Get Recommendations",   desc:"Top 10 hairstyles ranked by suitability, maintenance, and trend score." },
  { n:"04", title:"Save & Share",          desc:"Save your favourite recommendations and compare before/after looks." },
];

const HAIRSTYLES = ["Buzz Cut","Crew Cut","French Crop","Taper Fade","Quiff","Pompadour","Curtains","Wolf Cut","Undercut","Slick Back","Caesar Cut","Fade"];

const FAQS = [
  { q:"Is it free?",          a:"Yes. Core analysis and recommendations are completely free. No credit card needed." },
  { q:"How accurate is AI?",  a:"Face shape detection is ~85% accurate using MediaPipe. Results improve with well-lit photos." },
  { q:"Are my photos safe?",  a:"Photos go to your own Cloudinary account (free). No third-party sharing." },
  { q:"Any phone camera OK?", a:"Yes — any modern smartphone in good lighting works perfectly." },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-dark-900">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 backdrop-blur-xl bg-dark-900/80">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-600 to-brand-400 flex items-center justify-center">
              <Scissors className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-lg text-white">HairVision <span className="gold-text">AI</span></span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm text-white/60">
            {["Features","How It Works","FAQ"].map(i=><a key={i} href={`#${i.toLowerCase().replace(/ /g,"-")}`} className="hover:text-white transition-colors">{i}</a>)}
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="text-sm text-white/60 hover:text-white transition-colors">Login</Link>
            <Link href="/auth/register" className="btn-primary text-sm py-2 px-4">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-brand-500/10 blur-[120px]" />
        </div>
        <div className="absolute inset-0 opacity-[0.03]" style={{backgroundImage:"radial-gradient(circle,#d4891e 1px,transparent 1px)",backgroundSize:"40px 40px"}} />
        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <motion.div initial="hidden" animate="show" variants={fu} custom={0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 text-sm font-medium mb-8">
            <Sparkles className="w-4 h-4" /> Powered by MediaPipe + OpenCV — 100% Free
          </motion.div>
          <motion.h1 initial="hidden" animate="show" variants={fu} custom={1}
            className="font-display text-5xl md:text-7xl font-black text-white leading-[1.05] mb-6">
            Find Your Perfect<br /><span className="gold-text">Hairstyle</span> With AI
          </motion.h1>
          <motion.p initial="hidden" animate="show" variants={fu} custom={2}
            className="text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload 4 photos. AI analyses your face shape and hair. Get your top 10 personalized hairstyle recommendations instantly.
          </motion.p>
          <motion.div initial="hidden" animate="show" variants={fu} custom={3}
            className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth/register" className="btn-primary text-base px-8 py-4">
              Start Free Analysis <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="#how-it-works" className="btn-outline text-base px-8 py-4">See How It Works</Link>
          </motion.div>
          <motion.div initial="hidden" animate="show" variants={fu} custom={4}
            className="mt-14 flex flex-wrap justify-center gap-2">
            {HAIRSTYLES.map(h=><span key={h} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/40 text-xs">{h}</span>)}
          </motion.div>
        </div>
        <a href="#features" className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/30 hover:text-white/60 transition-colors animate-bounce">
          <ChevronDown className="w-6 h-6" />
        </a>
      </section>

      {/* Features */}
      <section id="features" className="py-28 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-brand-400 text-sm font-semibold tracking-widest uppercase mb-3">Features</p>
            <h2 className="section-title">Everything You Need to <span className="gold-text">Look Your Best</span></h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f,i)=>(
              <motion.div key={f.title} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} transition={{delay:i*0.08}} viewport={{once:true}}
                className="card-hover p-8 group">
                <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mb-5 group-hover:bg-brand-500/20 transition-colors">
                  <f.icon className="w-6 h-6 text-brand-400" />
                </div>
                <h3 className="font-semibold text-white text-lg mb-2">{f.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-28 px-6 bg-dark-800/30">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-brand-400 text-sm font-semibold tracking-widest uppercase mb-3">Process</p>
            <h2 className="section-title">How It <span className="gold-text">Works</span></h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {STEPS.map((s,i)=>(
              <motion.div key={s.n} initial={{opacity:0,x:i%2===0?-20:20}} whileInView={{opacity:1,x:0}} transition={{delay:i*0.1}} viewport={{once:true}}
                className="flex gap-5 p-8 card">
                <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-600 to-brand-400 flex items-center justify-center">
                  <span className="font-display font-black text-xl text-white">{s.n}</span>
                </div>
                <div>
                  <h3 className="font-semibold text-white text-xl mb-2">{s.title}</h3>
                  <p className="text-white/50 leading-relaxed">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-28 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="section-title">Frequently Asked <span className="gold-text">Questions</span></h2>
          </div>
          <div className="space-y-4">
            {FAQS.map((f,i)=>(
              <motion.div key={i} initial={{opacity:0}} whileInView={{opacity:1}} transition={{delay:i*0.05}} viewport={{once:true}}
                className="card p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-brand-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white mb-1">{f.q}</p>
                    <p className="text-white/50 text-sm leading-relaxed">{f.a}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-28 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="card p-12 border-brand-500/20">
            <h2 className="section-title mb-4">Ready to Find Your <span className="gold-text">Perfect Look?</span></h2>
            <p className="text-white/50 mb-8">Join thousands who've discovered their ideal hairstyle with AI. Free forever.</p>
            <Link href="/auth/register" className="btn-primary text-lg px-10 py-4">
              Start Free Analysis <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Scissors className="w-4 h-4 text-brand-400" />
            <span className="font-display font-bold text-white text-sm">HairVision <span className="gold-text">AI</span></span>
          </div>
          <p className="text-white/30 text-sm">© 2025 HairVision AI — MIT License — 100% Free & Open Source</p>
          <div className="flex gap-5 text-sm text-white/40">
            <Link href="/auth/login"    className="hover:text-white transition-colors">Login</Link>
            <Link href="/auth/register" className="hover:text-white transition-colors">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
