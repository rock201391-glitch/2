import { CalendarDays, ChevronLeft, ChevronRight, Gavel, PackageCheck, ShoppingBag, Truck, Wrench } from "lucide-react";
import { useEffect, useRef } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { useProducts } from "../contexts/ProductsContext";

interface HomePageProps {
  onNavigate: (page: string) => void;
  onProductClick?: (product: any) => void;
}

export default function HomePage({ onNavigate, onProductClick }: HomePageProps) {
  const { isArabic, direction, t } = useLanguage();
  const { products, loading } = useProducts();
  const rail = useRef<HTMLDivElement>(null);
  const pausedUntil = useRef(0);
  const interacting = useRef(false);
  const featured = [...products].filter(p => p.is_active !== false).sort((a,b) => Number(!!b.is_pinned)-Number(!!a.is_pinned) || (a.pinned_order ?? 999)-(b.pinned_order ?? 999)).slice(0,12);
  const Arrow = isArabic ? ChevronLeft : ChevronRight;
  const pause = () => { pausedUntil.current = Date.now() + 5000; };
  function move(forward: boolean) {
    const el = rail.current;
    if (!el || !el.firstElementChild) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 2) return;
    const position = Math.abs(el.scrollLeft);
    const sign = isArabic ? -1 : 1;
    const step = el.firstElementChild.getBoundingClientRect().width + 16;
    const next = forward ? (position >= max-3 ? 0 : Math.min(max, position+step)) : (position <= 3 ? max : Math.max(0,position-step));
    el.scrollTo({left: sign*next, behavior: 'smooth'});
  }
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && !interacting.current && Date.now() >= pausedUntil.current) move(true);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [isArabic, featured.length]);
  const services = [
    {title:t('تسوق الدرونات','Shop Drones'),cta:t('تسوق الآن','Shop Now'),icon:ShoppingBag,page:'shop'},
    {title:t('استأجر درون','Rent a Drone'),cta:t('احجز الآن','Book Now'),icon:CalendarDays,page:'rentals'},
    {title:t('مزادات الدرونات','Drone Auctions'),cta:t('دخول المزادات','View Auctions'),icon:Gavel,page:'auctions'},
    {title:t('ورشة الدرونات','Drone Workshop'),cta:t('دخول الورشة','Open Workshop'),icon:Wrench,page:'workshop'},
  ];
  const steps = [
    {title:t('اختر واطلب','Choose & Order'),icon:ShoppingBag},
    {title:t('نجهز طلبك','We Prepare It'),icon:PackageCheck},
    {title:t('استلم طلبك','Receive Your Order'),icon:Truck},
  ];
  const money = (value: number) => `${Number(value).toFixed(3).replace(/\.?0+$/, '')} ${t('ر.ع.','OMR')}`;
  return (
    <div dir={direction} className="min-h-screen bg-[#F5F2EA] text-[#0F3A2B]">
      <section className="px-4 py-8 md:py-12">
        <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-2">
          <div className="order-1 flex justify-center lg:order-2">
            <div className="h-[280px] w-full max-w-xl overflow-hidden rounded-[34px] border border-[#D9D0BE] bg-[#FFFDF9] shadow-lg sm:h-[400px]">
              <video src="/omani-drone.mp4" autoPlay muted loop playsInline className="h-full w-full object-cover" />
            </div>
          </div>
          <h1 className="order-2 text-center text-4xl font-black leading-tight lg:order-1 lg:text-start md:text-6xl">{t('نظرتكم من فوق','Your View From Above')}</h1>
        </div>
      </section>
      <section className="px-4 py-10 md:py-14">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex items-center justify-between gap-3">
            <h2 className="text-xl font-black sm:text-3xl">{t('اكتشف منتجاتنا','Discover Our Products')}</h2>
            <div className="flex shrink-0 gap-2" dir="ltr">
              <button type="button" aria-label={t('تحريك لليسار','Scroll left')} onClick={()=>{pause();move(isArabic);}} className="grid h-11 w-11 place-items-center rounded-full border border-[#D9D0BE] bg-white hover:bg-[#E7EFEB]"><ChevronLeft /></button>
              <button type="button" aria-label={t('تحريك لليمين','Scroll right')} onClick={()=>{pause();move(!isArabic);}} className="grid h-11 w-11 place-items-center rounded-full bg-[#0F3A2B] text-white hover:bg-[#17533C]"><ChevronRight /></button>
            </div>
          </div>
          {loading ? <p className="py-12 text-center">{t('جاري تحميل المنتجات...','Loading products...')}</p> : featured.length === 0 ? <p className="py-12 text-center">{t('لا توجد منتجات حالياً','No products available')}</p> : (
            <div ref={rail} onPointerDown={()=>{interacting.current=true;pause();}} onPointerUp={()=>{interacting.current=false;pause();}} onPointerCancel={()=>{interacting.current=false;pause();}} onPointerLeave={()=>{interacting.current=false;pause();}} onWheel={pause} onTouchEnd={()=>{interacting.current=false;pause();}} onFocusCapture={pause} className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {featured.map(product=>{
                const price = Number(product.price);
                const old = Number(product.original_price);
                const discount = product.discount_enabled && old > price && price >= 0;
                return <button key={product.id} type="button" onClick={()=>onProductClick ? onProductClick(product) : onNavigate('shop')} className="group relative flex w-[calc((100%_-_16px)/2)] min-w-0 shrink-0 snap-start flex-col rounded-[24px] border border-[#E2DAC8] bg-[#FFFDF9] p-3 text-start shadow-sm transition hover:border-[#0F3A2B]/40 sm:w-[calc((100%_-_32px)/3)] lg:w-[calc((100%_-_48px)/4)] sm:p-4">
                  <div className="relative mb-4 aspect-square overflow-hidden rounded-2xl bg-white">
                    {product.image_url ? <img src={product.image_url} alt={product.name} loading="lazy" draggable={false} className="h-full w-full object-contain p-2 transition duration-300 group-hover:scale-105"/> : <div className="grid h-full place-items-center"><ShoppingBag className="h-10 w-10 opacity-30"/></div>}
                    {discount && <span className="absolute start-2 top-2 rounded-full bg-[#0F3A2B] px-2.5 py-1 text-xs font-bold text-white">-{Math.round((old-price)/old*100)}%</span>}
                  </div>
                  <h3 className="mb-2 line-clamp-2 min-h-[2.5rem] text-sm font-black sm:text-base">{product.name}</h3>
                  <div className="mb-4 flex flex-wrap items-center gap-2"><span className="font-black">{money(price)}</span>{discount && <span className="text-xs text-gray-500 line-through">{money(old)}</span>}</div>
                  <span className="mt-auto flex items-center justify-between gap-1 rounded-xl bg-[#0F3A2B] px-3 py-3 text-xs font-bold text-white sm:text-sm">{t('عرض المنتج','View Product')}<Arrow className="h-4 w-4 shrink-0"/></span>
                </button>;
              })}
            </div>
          )}
          <div className="mt-6 flex justify-center"><button type="button" onClick={()=>onNavigate('shop')} className="flex w-full max-w-sm items-center justify-center gap-3 rounded-2xl border-2 border-[#0F3A2B] px-8 py-4 font-black transition hover:bg-[#0F3A2B] hover:text-white">{t('تصفح جميع المنتجات','Browse All Products')}<Arrow className="h-5 w-5"/></button></div>
        </div>
      </section>
      <section className="px-4 py-12 md:py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-8 text-center text-2xl font-black md:text-4xl">{t('خدمات مرقاب','Mergab Services')}</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {services.map(({title,cta,icon:Icon,page})=><button key={page} type="button" onClick={()=>onNavigate(page)} className="group flex flex-col items-center rounded-[28px] border border-[#E2DAC8] bg-[#FFFDF9] p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:p-6">
              <span className="mb-5 grid h-16 w-16 place-items-center rounded-[22px] bg-[#E7EFEB] transition group-hover:bg-[#0F3A2B] group-hover:text-white sm:h-20 sm:w-20"><Icon className="h-8 w-8 sm:h-10 sm:w-10"/></span>
              <h3 className="mb-6 text-center text-base font-black sm:text-xl">{title}</h3>
              <span className="mt-auto flex w-full items-center justify-between gap-1 rounded-xl bg-[#0F3A2B] px-3 py-3.5 text-xs font-black text-white transition group-hover:bg-[#17533C] sm:text-sm">{cta}<Arrow className="h-4 w-4 shrink-0"/></span>
            </button>)}
          </div>
        </div>
      </section>
      <section className="border-t border-[#EAE3D4] px-4 py-12 md:py-16">
        <div className="mx-auto max-w-7xl rounded-[32px] border border-[#E2DAC8] bg-[#FFFDF9] px-3 py-8 sm:px-8 sm:py-12">
          <h2 className="mb-10 text-center text-2xl font-black md:text-4xl">{t('طلبك في ثلاث خطوات','Your Order in Three Steps')}</h2>
          <div className="relative grid grid-cols-3 gap-2 sm:gap-6">
            <div aria-hidden="true" className="absolute start-[16.67%] end-[16.67%] top-12 border-t-2 border-dashed border-[#C9D7CE]"/>
            {steps.map(({title,icon:Icon},index)=><div key={index} className="relative flex flex-col items-center text-center">
              <div className="relative grid h-20 w-20 place-items-center rounded-full border-4 border-[#FFFDF9] bg-[#E7EFEB] sm:h-24 sm:w-24"><Icon className="h-8 w-8 sm:h-10 sm:w-10"/><span className="absolute -top-2 end-0 grid h-7 w-7 place-items-center rounded-full bg-[#0F3A2B] text-xs font-black text-white">0{index+1}</span></div>
              <h3 className="mt-5 text-sm font-black sm:text-xl">{title}</h3>
            </div>)}
          </div>
        </div>
      </section>
    </div>
  );
}
