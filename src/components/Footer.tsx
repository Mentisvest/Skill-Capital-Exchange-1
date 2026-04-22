import logo from '@assets/Untitled_design-2_1776688854972.png';

export default function Footer() {
  return (
    <footer className="border-t border-[#1a3654]/8" style={{ backgroundColor: '#1a3654' }}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src={logo} alt="Mentisvest" className="h-7 w-auto rounded-lg opacity-80" />
          <p className="font-syne text-xs text-white/25 leading-none">Skill is the New Capital</p>
        </div>
        <p className="text-[10px] font-syne text-white/15 tracking-wide">
          © {new Date().getFullYear()} Mentisvest
        </p>
      </div>
    </footer>
  );
}
