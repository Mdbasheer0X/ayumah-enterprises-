import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initSpecsCanvas } from './webgl/specsCanvas';

gsap.registerPlugin(ScrollTrigger);

const PHOTO_FEEDING_HOUSE = '/assets/aistudio/images__6__2d252797.jpeg';
const PHOTO_CHICKEN_FEEDING = '/assets/aistudio/images__8__54be1a2e.jpeg';
const PHOTO_DAY_OLD_CARTON = '/assets/aistudio/images__12__d8aed535.jpeg';
const PHOTO_DAY_OLD_FLOCK = '/assets/aistudio/images__13__0370b32e.jpeg';
const PHOTO_EGG = '/assets/aistudio/images__14__a7aadc6c.jpeg';
const PHOTO_LAYERS_CAGE = '/assets/aistudio/images__10__ef892513.jpeg';
const PHOTO_MANURE_SACKS = '/assets/aistudio/images__17__d7f80adc.jpeg';
const PHOTO_MANURE_OUTDOOR = '/assets/aistudio/images__16__83d9aace.jpeg';

const WHATSAPP_PRIMARY = '2348161832755';
const WHATSAPP_SECONDARY = '2349162946372';

type ProductId =
  | 'day-old'
  | 'fresh-chicken'
  | 'point-of-lay'
  | 'eggs'
  | 'manure';

interface ProductMeta {
  id: ProductId;
  name: string;
  tagline: string;
  summary: string;
  image: string;
  imageAlt: string;
  isEggStudio?: boolean;
  unitSingular: string;
  unitPlural: string;
  quickCounts: number[];
  variants: string[];
}

const PRODUCTS: ProductMeta[] = [
  {
    id: 'day-old',
    name: 'Day Old Chickens',
    tagline: 'Ordered per carton',
    summary:
      'Healthy, active day-old chicks packed safely in ventilated cartons. Prices update weekly — message us on WhatsApp for today’s rate.',
    image: PHOTO_DAY_OLD_CARTON,
    imageAlt: 'Day-old yellow chicks inside a farm carton on wood shavings',
    unitSingular: 'Carton',
    unitPlural: 'Cartons',
    quickCounts: [1, 2, 5, 10],
    variants: [
      'Broiler Chicks (Per Carton)',
      'Layer Chicks (Per Carton)',
      'Noiler / Cockerel (Per Carton)',
    ],
  },
  {
    id: 'fresh-chicken',
    name: 'Fresh Chicken',
    tagline: 'Per carton · Live or dressed',
    summary:
      'Well-fed broiler chickens raised on clean litter and balanced feed, available per carton (live or freshly dressed).',
    image: PHOTO_CHICKEN_FEEDING,
    imageAlt: 'White broiler chickens eating around a farm feeder on wood shavings',
    unitSingular: 'Carton',
    unitPlural: 'Cartons',
    quickCounts: [1, 2, 5, 10],
    variants: [
      'Live Broilers (Per Carton)',
      'Fresh Dressed Chicken (Per Carton)',
    ],
  },
  {
    id: 'point-of-lay',
    name: 'Layers Point of Lay',
    tagline: 'Ordered per carton',
    summary:
      'Uniform 16–18 week point-of-lay pullets raised on a complete vaccination program and supplied per carton.',
    image: PHOTO_LAYERS_CAGE,
    imageAlt: 'Point-of-lay brown hens in clean layer cages with fresh eggs',
    unitSingular: 'Carton',
    unitPlural: 'Cartons',
    quickCounts: [1, 2, 5, 10],
    variants: [
      '16–18 Weeks Pullets (Per Carton)',
      'Cage-Ready Layers (Per Carton)',
    ],
  },
  {
    id: 'eggs',
    name: 'Eggs',
    tagline: 'Choose how many crates',
    summary:
      'Farm-fresh, thick-shelled table eggs gathered daily straight from our layer house (30 eggs per crate).',
    image: PHOTO_EGG,
    imageAlt: 'Fresh brown farm egg from Ayumah Enterprise',
    isEggStudio: true,
    unitSingular: 'Crate',
    unitPlural: 'Crates',
    quickCounts: [1, 5, 10, 20, 30],
    variants: [
      'Standard Table Eggs (30 Eggs / Crate)',
      'Jumbo Size Eggs (30 Eggs / Crate)',
    ],
  },
  {
    id: 'manure',
    name: 'Manure (Chicken Waste)',
    tagline: 'Bagged organic litter',
    summary:
      'Dry, nutrient-rich poultry manure packed directly in 100 kg / 50 kg / 25 kg sacks for gardens and farmland.',
    image: PHOTO_MANURE_SACKS,
    imageAlt: 'Sacks filled with organic poultry manure at Ayumah Enterprise',
    unitSingular: 'Bag',
    unitPlural: 'Bags',
    quickCounts: [1, 5, 10, 25],
    variants: ['25 kg Bag', '50 kg Farm Sack', '100 kg Full Sack'],
  },
];

interface ReelScene {
  src: string;
  alt: string;
  kicker: string;
  title: string;
  sub: string;
  productId: ProductId;
  pan: 'pan-a' | 'pan-b';
}

const INTRO_REEL_SCENES: ReelScene[] = [
  {
    src: PHOTO_FEEDING_HOUSE,
    alt: 'Ayumah Enterprise poultry house with white broilers feeding along yellow feeders',
    kicker: '01 · Our Poultry House',
    title: 'Ayumah Enterprise · Built on Trust',
    sub: 'Clean, well-ventilated pens at No 6 Damuna Close, Abatoua where birds feed and grow strong daily.',
    productId: 'fresh-chicken',
    pan: 'pan-a',
  },
  {
    src: PHOTO_CHICKEN_FEEDING,
    alt: 'White broiler chickens eating around a farm feeder bucket on wood shavings',
    kicker: '02 · Fresh Chicken',
    title: 'Well-Fed Broilers Per Carton',
    sub: 'Healthy meat birds supplied live or freshly dressed by the carton — ask today’s weekly rate on WhatsApp.',
    productId: 'fresh-chicken',
    pan: 'pan-b',
  },
  {
    src: PHOTO_DAY_OLD_CARTON,
    alt: 'Healthy day-old chicks packed inside a ventilated carton on wood shavings',
    kicker: '03 · Day Old Chickens',
    title: 'Active Chicks in Ventilated Cartons',
    sub: 'Vigorous day-old broiler, layer, and noiler chicks packed per carton ready for brooding.',
    productId: 'day-old',
    pan: 'pan-a',
  },
  {
    src: PHOTO_LAYERS_CAGE,
    alt: 'Point-of-lay brown hens in clean layer cages with fresh eggs',
    kicker: '04 · Layers & Daily Eggs',
    title: 'Point of Lay & Fresh 30-Egg Crates',
    sub: '16–18 week pullets per carton plus farm-fresh table eggs — choose the exact number of crates you want.',
    productId: 'eggs',
    pan: 'pan-b',
  },
  {
    src: PHOTO_MANURE_SACKS,
    alt: 'Sacks filled with organic poultry manure inside Ayumah Enterprise',
    kicker: '05 · Organic Poultry Manure',
    title: 'Bagged 25 kg, 50 kg & 100 kg Sacks',
    sub: 'Dry, nutrient-rich chicken waste packed directly in farm sacks for crops, vegetables, and orchards.',
    productId: 'manure',
    pan: 'pan-a',
  },
];

interface BagItem {
  productId: ProductId;
  productName: string;
  variantLabel: string;
  unitSingular: string;
  unitPlural: string;
  qty: number;
  desireNote: string;
}

function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.76 14.07c-.24.68-1.4 1.3-1.93 1.38-.51.08-1.16.11-1.88-.12-.44-.14-1-.33-1.71-.64-3-1.3-4.96-4.33-5.11-4.53-.15-.2-1.22-1.62-1.22-3.09 0-1.47.77-2.2 1.04-2.5.27-.3.59-.38.79-.38h.57c.18 0 .43-.07.67.51.24.59.83 2.02.9 2.17.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.32.39-.45.52-.15.15-.31.31-.13.61.18.3.78 1.29 1.68 2.09 1.16 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.35.07.13.07.75-.17 1.43Z" />
    </svg>
  );
}

function buildWhatsAppUrl(phone: string, text: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [selectedProductId, setSelectedProductId] =
    useState<ProductId>('day-old');
  const [selectedVariantIdx, setSelectedVariantIdx] = useState<number>(0);
  const [orderQty, setOrderQty] = useState<number>(1);
  const [desireNote, setDesireNote] = useState<string>('');

  const [activeStage, setActiveStage] = useState<number>(0);
  const [captionFade, setCaptionFade] = useState<boolean>(false);
  const [splitPct, setSplitPct] = useState<number>(50);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);

  const [bag, setBag] = useState<BagItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>(
    'pickup'
  );
  const [tcAccepted, setTcAccepted] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>('');
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [lastSubmittedMessage, setLastSubmittedMessage] = useState<string>('');
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);
  const [reelIndex, setReelIndex] = useState<number>(0);
  const [reelPlaying, setReelPlaying] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const showcaseStages = useMemo(
    () => [
      {
        src: PHOTO_FEEDING_HOUSE,
        alt: 'Ayumah Enterprise poultry house with white broilers eating from yellow feeders',
        kicker: 'Picture 01 of 03 · Live Feeding Floor',
        title: 'Healthy Broilers & Feeding Lines',
        sub: 'White chickens raised on clean wood-shaving litter with continuous yellow feeders at No 6 Damuna Close, Abatoua.',
      },
      {
        src: PHOTO_LAYERS_CAGE,
        alt: 'Layers point of lay in clean poultry cages with fresh daily eggs',
        kicker: 'Picture 02 of 03 · Layers Point of Lay & Eggs',
        title: 'Point of Lay & Daily Eggs',
        sub: 'Productive layer hens and farm-fresh eggs collected every morning — choose your exact number of crates below.',
      },
      {
        src: PHOTO_DAY_OLD_FLOCK,
        alt: 'Healthy yellow day-old chicks ready by the carton at Ayumah Enterprise',
        kicker: 'Picture 03 of 03 · Day-Old Chicks by the Carton',
        title: 'Choose Carton or Crate & Order',
        sub: 'All chickens are supplied per carton and eggs per crate. Click below to select your desire and ask today’s weekly rate on WhatsApp.',
      },
    ],
    []
  );

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const showcaseRef = useRef<HTMLElement | null>(null);
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  const compWrapRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);
  const stageIdxRef = useRef<number>(0);
  const stageTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(
      heroCanvasRef.current,
      scrollProgressRef
    );
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    const onScroll = () => {
      const heroH = Math.max(window.innerHeight, 600);
      scrollProgressRef.current = Math.min(window.scrollY / heroH, 1.4);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.0,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let tiltTicker: (() => void) | null = null;

    const heroStage = heroStageRef.current;
    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 8;
      targetRotX = -ny * 6;
    };
    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };

    if (heroStage && tiltWrapRef.current && !prefersReduced) {
      heroStage.addEventListener('pointermove', onHeroMove);
      heroStage.addEventListener('pointerleave', onHeroLeave);
      tiltTicker = () => {
        curRotX += (targetRotX - curRotX) * 0.1;
        curRotY += (targetRotY - curRotY) * 0.1;
        if (tiltWrapRef.current) {
          tiltWrapRef.current.style.transform = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
        }
      };
      gsap.ticker.add(tiltTicker);
    }

    const gsapCtx = gsap.context(() => {
      if (prefersReduced) return;

      const frames = frameRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );
      if (showcaseRef.current && frames.length === 3) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: showcaseRef.current,
            start: 'top top',
            end: '+=200%',
            pin: true,
            scrub: 0.6,
            onUpdate: (self: { progress: number }) => {
              const t = self.progress * 2.5;
              let nextIdx = 0;
              if (t >= 1.85) nextIdx = 2;
              else if (t >= 0.85) nextIdx = 1;

              if (nextIdx !== stageIdxRef.current) {
                stageIdxRef.current = nextIdx;
                setCaptionFade(true);
                if (stageTimerRef.current !== null) {
                  window.clearTimeout(stageTimerRef.current);
                }
                stageTimerRef.current = window.setTimeout(() => {
                  stageTimerRef.current = null;
                  setActiveStage(nextIdx);
                  setCaptionFade(false);
                }, 90);
              }
            },
          },
        });

        const wipeStarts = [0.25, 1.25];
        frames.forEach((frame, i) => {
          if (i === 0) return;
          tl.fromTo(
            frame,
            { clipPath: 'inset(0 0 0 100%)' },
            { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.75 },
            wipeStarts[i - 1]
          );
        });
        tl.set({}, {}, 2.5);
      }

      if (bentoGridRef.current) {
        gsap.from('.reveal-tile', {
          y: 24,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bentoGridRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      }
    });

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
      }
      cleanupHeroGl();
      cleanupSpecsGl();
      gsapCtx.revert();
      if (tiltTicker) gsap.ticker.remove(tiltTicker);
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      heroStage?.removeEventListener('pointermove', onHeroMove);
      heroStage?.removeEventListener('pointerleave', onHeroLeave);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  useEffect(() => {
    if (!reelPlaying) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const timer = window.setTimeout(() => {
      setReelIndex((prev) => (prev + 1) % INTRO_REEL_SCENES.length);
    }, 4200);

    return () => window.clearTimeout(timer);
  }, [reelPlaying, reelIndex]);

  const selectStage = (idx: number) => {
    stageIdxRef.current = idx;
    setCaptionFade(true);
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      setActiveStage(idx);
      setCaptionFade(false);
    }, 90);
    frameRefs.current.forEach((frame, i) => {
      if (!frame) return;
      frame.style.clipPath =
        i <= idx ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)';
    });
  };

  const updateSplit = (pct: number, animate: boolean) => {
    const clamped = Math.max(0, Math.min(100, pct));
    setSplitAnimate(animate);
    setSplitPct(clamped);
  };

  const handleCompPointerDown = (e: {
    currentTarget: HTMLDivElement;
    pointerId: number;
    clientX: number;
  }) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerMove = (e: {
    currentTarget: HTMLDivElement;
    clientX: number;
  }) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerUp = () => {
    isDraggingRef.current = false;
  };

  const activeProduct =
    PRODUCTS.find((p) => p.id === selectedProductId) ?? PRODUCTS[0];
  const activeVariant =
    activeProduct.variants[selectedVariantIdx] ?? activeProduct.variants[0];
  const unitLabel =
    orderQty === 1 ? activeProduct.unitSingular : activeProduct.unitPlural;

  const singleItemWaMessage = useMemo(() => {
    const lines = [
      `Hello Ayumah Enterprise (RC 9248243),`,
      `I would like to ask for this week's price and availability for:`,
      `- Product: ${activeProduct.name}`,
      `- Option: ${activeVariant}`,
      `- Quantity: ${orderQty} ${unitLabel}`,
    ];
    if (desireNote.trim()) {
      lines.push(`- My Preference / Note: ${desireNote.trim()}`);
    }
    lines.push(
      `Please share the current weekly amount and pickup/delivery details (No 6 Damuna Close, Abatoua).`
    );
    return lines.join('\n');
  }, [activeProduct.name, activeVariant, orderQty, unitLabel, desireNote]);

  const bagWaMessage = useMemo(() => {
    const lines = [
      `Hello Ayumah Enterprise (RC 9248243),`,
      `I want to ask for the weekly amount and place an order for:`,
    ];
    bag.forEach((item, index) => {
      const u = item.qty === 1 ? item.unitSingular : item.unitPlural;
      let row = `${index + 1}. ${item.productName} (${item.variantLabel}) — ${item.qty} ${u}`;
      if (item.desireNote) {
        row += ` | Note: ${item.desireNote}`;
      }
      lines.push(row);
    });
    if (customerName.trim()) lines.push(`Name: ${customerName.trim()}`);
    if (customerPhone.trim()) lines.push(`Phone: ${customerPhone.trim()}`);
    lines.push(
      `Collection: ${fulfillment === 'pickup' ? 'Farm Pickup (No 6 Damuna Close, Abatoua)' : 'Request Delivery'}`
    );
    lines.push(
      `Please confirm today's total amount and payment details. (T&C noted: No refund after payment; no chicken exchange after 10 days.)`
    );
    return lines.join('\n');
  }, [bag, customerName, customerPhone, fulfillment]);

  const generalWaMessage =
    'Hello Ayumah Enterprise (RC 9248243), I would like to ask for this week’s poultry prices (Day Old Chickens, Fresh Chicken, Layers Point of Lay, Eggs, and Manure) and availability.';

  const handleSelectProduct = (id: ProductId, scrollToOrder = false) => {
    setSelectedProductId(id);
    setSelectedVariantIdx(0);
    setOrderQty(1);
    if (scrollToOrder) {
      document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const addToOrder = () => {
    setConfirmedRef(null);
    setFormError('');
    const note = desireNote.trim();
    setBag((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.productId === activeProduct.id &&
          item.variantLabel === activeVariant &&
          item.desireNote === note
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + orderQty };
        return next;
      }
      return [
        ...prev,
        {
          productId: activeProduct.id,
          productName: activeProduct.name,
          variantLabel: activeVariant,
          unitSingular: activeProduct.unitSingular,
          unitPlural: activeProduct.unitPlural,
          qty: orderQty,
          desireNote: note,
        },
      ];
    });
    setDrawerOpen(true);
  };

  const updateBagQty = (idx: number, delta: number) => {
    setBag((prev) => {
      const next = [...prev];
      const updated = next[idx].qty + delta;
      if (updated <= 0) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...next[idx], qty: updated };
      }
      return next;
    });
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setFormError('Please enter your name before submitting.');
      return;
    }
    const cleanDigits = customerPhone.replace(/\D/g, '');
    if (cleanDigits.length < 10) {
      setFormError('Please enter a valid 10–11 digit phone number.');
      return;
    }
    if (!tcAccepted) {
      setFormError(
        'Please accept the Terms & Conditions (no refund after payment; no chicken exchange after 10 days).'
      );
      return;
    }
    setFormError('');
    const refCode = `AYM-${Math.floor(1000 + Math.random() * 9000)}`;
    setLastSubmittedMessage(`Ref ${refCode}\n${bagWaMessage}`);
    setConfirmedRef(refCode);
    setBag([]);
  };

  const copyPhone = async (num: string) => {
    try {
      await navigator.clipboard.writeText(num);
      setCopiedPhone(num);
      window.setTimeout(() => setCopiedPhone(null), 1800);
    } catch {
      // Clipboard blocked fallback
    }
  };

  const totalUnits = bag.reduce((sum, item) => sum + item.qty, 0);

  return (
    <>
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="site-header" id="site-header">
        <div className="container header-inner">
          <a href="#hero" className="brand-wordmark">
            Ayumah Enterprise
          </a>

          <nav className="header-nav" aria-label="Primary">
            <a href="#showcase" className="nav-link">
              Showcase
            </a>
            <a href="#offerings" className="nav-link">
              Offerings
            </a>
            <a href="#order" className="nav-link">
              Order
            </a>
            <a href="#contact" className="nav-link">
              Contact
            </a>
          </nav>

          <div className="header-action">
            <button
              type="button"
              className="bag-cta-btn"
              id="bag-trigger"
              onClick={() => setDrawerOpen(true)}
            >
              <span>Order Bag</span>
              <span className="bag-count">{totalUnits}</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* SECTION 1: Live 3D Feeding Flock Canvas + Real Farm Feeding Photo + Offerings Bar */}
        <section id="hero" className="hero">
          <canvas
            ref={heroCanvasRef}
            id="hero-gl-canvas"
            className="hero-canvas"
            aria-hidden="true"
          />
          <div className="hero-scrim" aria-hidden="true" />

          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="meta-line">
                <span className="tabular">RC 9248243</span>
                <span aria-hidden="true">·</span>
                <span>No 6 Damuna Close, Abatoua</span>
              </div>

              <h1 className="hero-title">Good poultry services with trust.</h1>

              <p className="hero-sub">
                Welcome to Ayumah Enterprise — your trusted poultry farm in
                Abatoua supplying Day Old Chickens, Fresh Chicken, and Layers
                Point of Lay per carton, alongside fresh Table Eggs by the crate
                and bagged organic poultry manure.
              </p>

              <p className="hero-intro-note">
                We raise every flock in clean, well-fed houses and trade with
                clear terms and weekly market prices — watch our farm reel or
                message us on WhatsApp for today’s rate.
              </p>

              <div className="hero-actions">
                <a href="#order" className="btn btn-primary">
                  Choose Your Order
                </a>
                <a
                  href={buildWhatsAppUrl(WHATSAPP_PRIMARY, generalWaMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                >
                  <WhatsAppIcon size={18} />
                  <span>Ask Price on WhatsApp</span>
                </a>
                <button
                  type="button"
                  className="theme-btn"
                  aria-label="Toggle light or dark appearance"
                  onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                >
                  {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                </button>
              </div>
            </div>

            <div className="hero-stage" ref={heroStageRef} id="hero-stage">
              <div className="farm-tilt-card" ref={tiltWrapRef}>
                <div
                  className="motion-reel-viewport"
                  aria-roledescription="carousel"
                  aria-label="Ayumah Enterprise Farm Motion Reel"
                >
                  <div
                    className="motion-progress-bars"
                    role="tablist"
                    aria-label="Intro reel scenes"
                  >
                    {INTRO_REEL_SCENES.map((scene, idx) => {
                      const stateClass =
                        idx < reelIndex
                          ? 'is-past'
                          : idx === reelIndex
                            ? `is-current${reelPlaying ? '' : ' is-paused'}`
                            : '';
                      return (
                        <button
                          key={scene.kicker}
                          type="button"
                          role="tab"
                          aria-selected={reelIndex === idx}
                          aria-label={`Show ${scene.kicker}`}
                          className={`motion-bar-btn ${stateClass}`.trim()}
                          onClick={() => setReelIndex(idx)}
                        >
                          <span className="motion-bar-fill" />
                        </button>
                      );
                    })}
                  </div>

                  {INTRO_REEL_SCENES.map((scene, idx) => {
                    const isActive = reelIndex === idx;
                    return (
                      <figure
                        key={scene.kicker}
                        className={`motion-reel-slide${
                          isActive ? ' is-active' : ''
                        }${isActive && reelPlaying ? ' is-playing' : ''}`}
                      >
                        <img
                          src={scene.src}
                          alt={scene.alt}
                          className={`motion-reel-img ${scene.pan}`}
                          referrerPolicy="no-referrer"
                        />
                      </figure>
                    );
                  })}

                  <div className="motion-reel-scrim" aria-hidden="true" />

                  <div className="motion-overlay-copy" key={reelIndex}>
                    <span className="motion-scene-kicker">
                      {INTRO_REEL_SCENES[reelIndex].kicker}
                    </span>
                    <h2 className="motion-scene-title">
                      {INTRO_REEL_SCENES[reelIndex].title}
                    </h2>
                    <p className="motion-scene-sub">
                      {INTRO_REEL_SCENES[reelIndex].sub}
                    </p>
                  </div>
                </div>

                <div className="farm-card-caption">
                  <div className="motion-controls-left">
                    <button
                      type="button"
                      className="motion-mini-btn"
                      onClick={() => setReelPlaying((p) => !p)}
                      aria-label={
                        reelPlaying
                          ? 'Pause farm intro reel'
                          : 'Play farm intro reel'
                      }
                    >
                      {reelPlaying ? 'Pause' : 'Play'}
                    </button>
                    {INTRO_REEL_SCENES.map((scene, idx) => (
                      <button
                        key={scene.kicker}
                        type="button"
                        className={`motion-mini-btn tabular${
                          reelIndex === idx ? ' is-active' : ''
                        }`}
                        aria-label={`Jump to scene ${idx + 1}: ${scene.kicker}`}
                        onClick={() => setReelIndex(idx)}
                      >
                        0{idx + 1}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="motion-mini-btn is-active"
                    onClick={() =>
                      handleSelectProduct(
                        INTRO_REEL_SCENES[reelIndex].productId,
                        true
                      )
                    }
                  >
                    Order This →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Important Offerings Bar */}
          <div className="container offerings-bar-wrap">
            <div
              className="offerings-bar"
              role="navigation"
              aria-label="Our Poultry Offerings"
            >
              {PRODUCTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`offering-tab${
                    selectedProductId === item.id ? ' is-selected' : ''
                  }`}
                  onClick={() => handleSelectProduct(item.id, true)}
                >
                  <span className="offering-tab-name">{item.name}</span>
                  <span className="offering-tab-sub">{item.tagline}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 2: Pinned 3-Picture Scroll Showcase -> Leads directly to Order */}
        <section id="showcase" ref={showcaseRef} className="showcase-pin">
          <div className="showcase-viewport" id="showcase-viewport">
            <div className="showcase-frames" id="showcase-frames">
              {showcaseStages.map((stage, i) => (
                <figure
                  key={stage.kicker}
                  ref={(el: HTMLElement | null) => {
                    frameRefs.current[i] = el;
                  }}
                  className={`showcase-frame${i === 0 ? ' is-active' : ''}`}
                  data-index={i}
                >
                  <img
                    src={stage.src}
                    alt={stage.alt}
                    className="showcase-img"
                    referrerPolicy="no-referrer"
                  />
                </figure>
              ))}
            </div>

            <div className="showcase-hud">
              <div
                className={`showcase-caption${captionFade ? ' is-blurring' : ''}`}
                id="showcase-caption"
              >
                <span className="showcase-kicker tabular">
                  {showcaseStages[activeStage].kicker}
                </span>
                <h2 className="caption-title" id="caption-title">
                  {showcaseStages[activeStage].title}
                </h2>
                <p className="caption-sub" id="caption-sub">
                  {showcaseStages[activeStage].sub}
                </p>
              </div>

              <div className="showcase-controls">
                <a href="#order" className="showcase-order-btn">
                  <span>
                    {activeStage === 2
                      ? 'Click to Order Your Desire'
                      : 'Go to Order'}
                  </span>
                  <span aria-hidden="true">→</span>
                </a>

                <div
                  className="showcase-dots"
                  role="tablist"
                  aria-label="Farm showcase pictures"
                >
                  {showcaseStages.map((stage, i) => (
                    <button
                      key={stage.kicker}
                      type="button"
                      role="tab"
                      aria-selected={activeStage === i}
                      className={`stage-dot${activeStage === i ? ' is-active' : ''}`}
                      onClick={() => selectStage(i)}
                    >
                      0{i + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Interactive Comparison Slider (Broiler Feeding vs Layers Point of Lay) */}
        <section id="standards" className="thermal-section">
          <div className="container thermal-grid">
            <div
              className="comparison-wrap"
              ref={compWrapRef}
              id="comparison-wrap"
              onPointerDown={handleCompPointerDown}
              onPointerMove={handleCompPointerMove}
              onPointerUp={handleCompPointerUp}
              onPointerCancel={handleCompPointerUp}
            >
              <div className="comparison-layer comparison-hot">
                <img
                  src={PHOTO_LAYERS_CAGE}
                  alt="Layers point of lay hens in clean poultry cages with fresh eggs"
                  className="comparison-img"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div
                className="comparison-layer comparison-cold"
                id="comparison-cold"
                style={{
                  clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                  transition: splitAnimate
                    ? 'clip-path 360ms var(--ease-out)'
                    : 'none',
                }}
              >
                <img
                  src={PHOTO_CHICKEN_FEEDING}
                  alt="White broiler chickens eating from feeder bucket on wood shavings"
                  className="comparison-img"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div
                className={`comparison-handle${
                  splitPct <= 2 || splitPct >= 98 ? ' is-edge' : ''
                }`}
                id="comparison-handle"
                role="slider"
                tabIndex={0}
                aria-label="Compare feeding broilers and point of lay hens"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(splitPct)}
                style={{
                  left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
                  transition: splitAnimate
                    ? 'left 360ms var(--ease-out)'
                    : 'none',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') updateSplit(splitPct - 8, true);
                  if (e.key === 'ArrowRight') updateSplit(splitPct + 8, true);
                }}
              >
                <div className="handle-line" />
                <div className="handle-knob" aria-hidden="true">
                  ↔
                </div>
              </div>
            </div>

            <div className="thermal-copy">
              <h2 className="section-title">Raised clean, supplied direct.</h2>
              <p className="section-sub">
                Slide across to see our live feeding broilers alongside our
                point-of-lay layers. All chickens are supplied by the carton and
                fresh eggs by the crate from No 6 Damuna Close, Abatoua.
              </p>

              <div
                className="segmented-control"
                role="tablist"
                aria-label="View comparison"
              >
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct >= 98 ? ' is-active' : ''}`}
                  aria-selected={splitPct >= 98}
                  onClick={() => updateSplit(100, true)}
                >
                  Feeding Chickens
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct <= 2 ? ' is-active' : ''}`}
                  aria-selected={splitPct <= 2}
                  onClick={() => updateSplit(0, true)}
                >
                  Point of Lay
                </button>
              </div>

              <div className="thermal-metrics">
                <div className="metric-item">
                  <span className="metric-value tabular">9248243</span>
                  <span className="metric-label">Registered RC Number</span>
                </div>
                <div className="metric-item">
                  <span className="metric-value tabular">Weekly</span>
                  <span className="metric-label">Live Market Rates</span>
                </div>
                <div className="metric-item">
                  <span className="metric-value tabular">10 Days</span>
                  <span className="metric-label">Exchange Cutoff</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Offerings & Terms Bento Grid */}
        <section id="offerings" className="bento-section">
          <div className="container">
            <div className="section-header-stack">
              <h2 className="section-title">What we offer &amp; farm terms.</h2>
            </div>

            <div className="bento-grid" ref={bentoGridRef}>
              <article className="bento-tile bento-tall reveal-tile">
                <img
                  src={PHOTO_DAY_OLD_CARTON}
                  alt="Healthy day-old chicks packed in a carton at Ayumah Enterprise"
                  className="bento-img"
                  referrerPolicy="no-referrer"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">
                    Day Old Chickens, Fresh Chicken &amp; Point of Lay (Per
                    Carton)
                  </h3>
                  <p className="bento-sub">
                    Healthy day-old chicks, dressed or live fresh broilers, and
                    16–18 week point-of-lay pullets supplied by the carton.
                  </p>
                </div>
              </article>

              <article className="bento-tile bento-top reveal-tile">
                <img
                  src={PHOTO_EGG}
                  alt="Farm-fresh brown table egg"
                  className="bento-img is-egg-studio"
                  referrerPolicy="no-referrer"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">
                    Fresh Eggs (By the Crate) &amp; Poultry Manure
                  </h3>
                  <p className="bento-sub">
                    Choose exact egg crates (30 eggs per crate) plus bagged
                    organic chicken waste.
                  </p>
                </div>
              </article>

              <article
                id="terms"
                className="bento-tile bento-bottom reveal-tile"
              >
                <canvas
                  ref={specsCanvasRef}
                  id="specs-gl-canvas"
                  className="specs-canvas"
                  aria-hidden="true"
                />
                <div className="bento-footer bento-footer-specs">
                  <h3 className="bento-title">Terms &amp; Conditions (T&amp;C)</h3>
                  <div className="tc-list">
                    <span>01. No refund after payment is completed.</span>
                    <span>
                      02. There is no chicken exchange after 10 days of
                      purchase.
                    </span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 5: Interactive Order Configurator (Per Carton / Crate + WhatsApp Automated Quote) */}
        <section id="order" className="order-section">
          <div className="container order-grid">
            <div className="order-preview" id="order-preview">
              <img
                src={activeProduct.image}
                alt={activeProduct.imageAlt}
                className={`order-product-img${
                  activeProduct.isEggStudio ? ' is-egg-studio' : ''
                }`}
                referrerPolicy="no-referrer"
              />
              <div className="order-preview-bar">
                <span>
                  {activeProduct.name} · {orderQty} {unitLabel}
                </span>
                <span>Ask weekly rate on WhatsApp</span>
              </div>
            </div>

            <div className="order-panel">
              <div className="meta-line">
                <span>Ayumah Enterprise</span>
                <span aria-hidden="true">·</span>
                <span className="tabular">RC 9248243</span>
              </div>
              <h2 className="section-title" style={{ marginTop: 8 }}>
                {activeProduct.name}
              </h2>
              <p className="order-weekly-note">
                Prices change weekly — choose your carton or crate quantity and
                click WhatsApp to get today’s exact amount.
              </p>
              <p className="section-sub">{activeProduct.summary}</p>

              <div className="config-group">
                <span className="config-label">1. Select What We Offer</span>
                <div className="option-row">
                  {PRODUCTS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`choice-btn${
                        selectedProductId === p.id ? ' is-active' : ''
                      }`}
                      onClick={() => handleSelectProduct(p.id, false)}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="config-group">
                <span className="config-label">2. Choose Type / Option</span>
                <div className="option-row">
                  {activeProduct.variants.map((variant, idx) => (
                    <button
                      key={variant}
                      type="button"
                      className={`choice-btn${
                        selectedVariantIdx === idx ? ' is-active' : ''
                      }`}
                      onClick={() => setSelectedVariantIdx(idx)}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>

              <div className="config-group">
                <span className="config-label">
                  {activeProduct.id === 'eggs'
                    ? '3. How Many Crates of Eggs? (30 Eggs / Crate)'
                    : activeProduct.id === 'manure'
                      ? '3. How Many Bags of Manure?'
                      : `3. How Many Cartons of ${activeProduct.name}?`}
                </span>
                <div className="option-row" style={{ marginBottom: 10 }}>
                  {activeProduct.quickCounts.map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      className={`choice-btn${
                        orderQty === cnt ? ' is-active' : ''
                      }`}
                      onClick={() => setOrderQty(cnt)}
                    >
                      <span className="tabular">{cnt}</span>
                      <span>
                        {cnt === 1
                          ? activeProduct.unitSingular
                          : activeProduct.unitPlural}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="qty-inline-row">
                  <button
                    type="button"
                    className="qty-btn"
                    aria-label={`Decrease ${activeProduct.unitPlural}`}
                    onClick={() => setOrderQty((q) => Math.max(1, q - 1))}
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    aria-label={`Number of ${activeProduct.unitPlural}`}
                    className="qty-number-input"
                    value={orderQty}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setOrderQty(Number.isFinite(val) && val >= 1 ? val : 1);
                    }}
                  />
                  <span className="qty-unit-text">{unitLabel}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    aria-label={`Increase ${activeProduct.unitPlural}`}
                    onClick={() => setOrderQty((q) => q + 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="config-group">
                <label className="config-label" htmlFor="desire-note">
                  4. Specify Your Desire (optional details)
                </label>
                <input
                  id="desire-note"
                  type="text"
                  className="desire-input"
                  placeholder="e.g. Heavy weight birds, pickup tomorrow morning, delivery..."
                  value={desireNote}
                  onChange={(e) => setDesireNote(e.target.value)}
                />
              </div>

              <div className="tc-box">
                <span className="tc-box-title">
                  Terms &amp; Conditions (T&amp;C)
                </span>
                <div className="tc-box-items">
                  <span>• No refund after payment.</span>
                  <span>
                    • There is no chicken exchange after 10 days of purchase.
                  </span>
                </div>
              </div>

              <div className="order-cta-stack">
                <a
                  href={buildWhatsAppUrl(WHATSAPP_PRIMARY, singleItemWaMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                  id="whatsapp-quote-btn"
                >
                  <WhatsAppIcon size={19} />
                  <span>Ask Amount on WhatsApp</span>
                </a>

                <button
                  type="button"
                  className="btn btn-primary"
                  id="add-to-bag-btn"
                  onClick={addToOrder}
                >
                  Add to Order Bag ({orderQty} {unitLabel})
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Manure (Chicken Waste) Real Farm Supply Section */}
        <section id="manure" className="manure-section">
          <div className="container">
            <div className="manure-header">
              <div>
                <h2 className="section-title">Organic Poultry Manure.</h2>
                <p className="section-sub">
                  Rich, bagged chicken waste straight from our poultry pens —
                  ideal for crops, vegetables, and farm soil enrichment.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleSelectProduct('manure', true)}
              >
                Order Manure Bags
              </button>
            </div>

            <div className="manure-grid">
              <figure className="manure-card">
                <img
                  src={PHOTO_MANURE_SACKS}
                  alt="Bagged sacks of organic poultry manure inside Ayumah Enterprise farm"
                  className="manure-img"
                  referrerPolicy="no-referrer"
                />
                <figcaption className="manure-caption">
                  <strong>Bagged Poultry Manure Sacks</strong>
                  <span>25 kg · 50 kg · 100 kg sacks</span>
                </figcaption>
              </figure>

              <figure className="manure-card">
                <img
                  src={PHOTO_MANURE_OUTDOOR}
                  alt="Freshly heaped and bagged poultry manure ready for farm pickup at Ayumah Enterprise"
                  className="manure-img"
                  referrerPolicy="no-referrer"
                />
                <figcaption className="manure-caption">
                  <strong>Bulk &amp; Pickup Yard</strong>
                  <span>Ready at No 6 Damuna Close, Abatoua</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* SECTION 6: Reach Out / Contact Details */}
        <section id="contact" className="contact-section">
          <div className="container contact-grid">
            <div>
              <h2 className="section-title">Reach out to us.</h2>
              <p className="section-sub">
                Message us directly on WhatsApp or call to confirm this week’s
                amount, reserve cartons of day-old chicks, point-of-lay layers,
                fresh chicken, egg crates, or poultry manure.
              </p>
            </div>

            <div className="contact-details">
              <div className="contact-row">
                <span className="contact-key">Company</span>
                <span className="contact-val">AYUMAH ENTERPRISE</span>
              </div>
              <div className="contact-row">
                <span className="contact-key">RC Number</span>
                <span className="contact-val tabular">9248243</span>
              </div>
              <div className="contact-row">
                <span className="contact-key">Address</span>
                <span className="contact-val">
                  No 6 Damuna Close, Abatoua
                </span>
              </div>
              <div className="contact-row">
                <span className="contact-key">WhatsApp &amp; Phone</span>
                <div className="contact-phones">
                  <a
                    href={buildWhatsAppUrl(WHATSAPP_PRIMARY, generalWaMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="wa-inline-link"
                  >
                    <WhatsAppIcon size={16} />
                    <span>WhatsApp 08161832755</span>
                  </a>
                  <a
                    href={buildWhatsAppUrl(WHATSAPP_SECONDARY, generalWaMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="wa-inline-link"
                  >
                    <WhatsAppIcon size={16} />
                    <span>WhatsApp 09162946372</span>
                  </a>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => copyPhone('08161832755, 09162946372')}
                  >
                    {copiedPhone ? 'Copied' : 'Copy Numbers'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-brand">Ayumah Enterprise · RC 9248243</span>
          <span>No 6 Damuna Close, Abatoua · 08161832755 / 09162946372</span>
          <span>© 2026 Ayumah Enterprise</span>
        </div>
      </footer>

      {/* Slide-Over Order Bag Drawer */}
      <div
        className="drawer-backdrop"
        id="drawer-backdrop"
        hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className="bag-drawer"
        id="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        hidden={!drawerOpen}
      >
        <div className="drawer-header">
          <h2 id="drawer-title" className="drawer-title">
            Your Order List
          </h2>
          <button
            type="button"
            className="icon-btn"
            id="drawer-close"
            aria-label="Close order drawer"
            onClick={() => setDrawerOpen(false)}
          >
            ✕
          </button>
        </div>

        <div className="drawer-body">
          {confirmedRef ? (
            <div className="order-receipt">
              <h3>Order Request Ready</h3>
              <div className="meta-line">
                <span className="tabular">Ref: {confirmedRef}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {fulfillment === 'pickup' ? 'Farm Pickup' : 'Delivery'}
                </span>
              </div>
              <p className="bag-item-meta">
                Click WhatsApp below to send your order details automatically and
                receive this week’s exact amount from Ayumah Enterprise.
              </p>
              <a
                href={buildWhatsAppUrl(WHATSAPP_PRIMARY, lastSubmittedMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-sm"
              >
                <WhatsAppIcon size={17} />
                <span>Send on WhatsApp Now</span>
              </a>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setConfirmedRef(null);
                  setDrawerOpen(false);
                }}
              >
                Close
              </button>
            </div>
          ) : bag.length === 0 ? (
            <div className="drawer-empty">
              <p>No poultry items selected yet.</p>
              <a
                href="#order"
                className="btn btn-primary btn-sm"
                onClick={() => setDrawerOpen(false)}
              >
                Choose Offerings
              </a>
            </div>
          ) : (
            <>
              <div>
                {bag.map((item, idx) => {
                  const prodMeta = PRODUCTS.find(
                    (p) => p.id === item.productId
                  );
                  const u =
                    item.qty === 1 ? item.unitSingular : item.unitPlural;
                  return (
                    <div
                      key={`${item.productId}-${item.variantLabel}-${idx}`}
                      className="bag-item"
                    >
                      <img
                        src={prodMeta?.image ?? PHOTO_CHICKEN_FEEDING}
                        alt={item.productName}
                        className="bag-item-thumb"
                        referrerPolicy="no-referrer"
                      />
                      <div className="bag-item-info">
                        <div className="bag-item-name">{item.productName}</div>
                        <div className="bag-item-meta tabular">
                          {item.variantLabel} · {item.qty} {u}
                        </div>
                        {item.desireNote && (
                          <div className="bag-item-desire">
                            Note: {item.desireNote}
                          </div>
                        )}
                        <div className="bag-qty-row">
                          <button
                            type="button"
                            className="qty-btn"
                            aria-label="Decrease quantity"
                            onClick={() => updateBagQty(idx, -1)}
                          >
                            -
                          </button>
                          <span className="bag-qty">{item.qty}</span>
                          <button
                            type="button"
                            className="qty-btn"
                            aria-label="Increase quantity"
                            onClick={() => updateBagQty(idx, 1)}
                          >
                            +
                          </button>
                          <span className="bag-item-meta">{u}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                id="order-checkout-form"
                className="drawer-form"
                onSubmit={handleConfirmOrder}
              >
                <label className="drawer-field">
                  <span>Full Name</span>
                  <input
                    type="text"
                    className="desire-input"
                    placeholder="Your name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </label>

                <label className="drawer-field">
                  <span>Phone Number</span>
                  <input
                    type="tel"
                    className="desire-input"
                    placeholder="e.g. 08161832755"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </label>

                <div className="drawer-field">
                  <span>Collection</span>
                  <div className="option-row">
                    <button
                      type="button"
                      className={`choice-btn${
                        fulfillment === 'pickup' ? ' is-active' : ''
                      }`}
                      onClick={() => setFulfillment('pickup')}
                    >
                      Pickup (Abatoua)
                    </button>
                    <button
                      type="button"
                      className={`choice-btn${
                        fulfillment === 'delivery' ? ' is-active' : ''
                      }`}
                      onClick={() => setFulfillment('delivery')}
                    >
                      Request Delivery
                    </button>
                  </div>
                </div>

                <label className="tc-agree-label">
                  <input
                    type="checkbox"
                    checked={tcAccepted}
                    onChange={(e) => setTcAccepted(e.target.checked)}
                  />
                  <span>
                    I accept T&amp;C: No refund after payment. No chicken
                    exchange after 10 days of purchase.
                  </span>
                </label>

                {formError && <p className="form-error">{formError}</p>}
              </form>
            </>
          )}
        </div>

        {bag.length > 0 && !confirmedRef && (
          <div className="drawer-footer">
            <div className="drawer-total-row">
              <span>Weekly Rate Quote</span>
              <span className="tabular">{totalUnits} items</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <a
                href={buildWhatsAppUrl(WHATSAPP_PRIMARY, bagWaMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-full"
                id="whatsapp-bag-btn"
              >
                <WhatsAppIcon size={19} />
                <span>Send Order &amp; Ask Price on WhatsApp</span>
              </a>
              <button
                type="submit"
                form="order-checkout-form"
                className="btn btn-primary btn-full"
                id="checkout-btn"
              >
                Save Order Reference
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
