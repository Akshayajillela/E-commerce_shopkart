import { Link } from 'react-router-dom'
import { FiGithub, FiTwitter, FiInstagram, FiFacebook } from 'react-icons/fi'

const footerLinks = {
  'Get to Know Us': [
    { label: 'About ShopKart', to: '#' },
    { label: 'Careers', to: '#' },
    { label: 'Blog', to: '#' },
  ],
  'Make Money with Us': [
    { label: 'Sell on ShopKart', to: '#' },
    { label: 'Become Affiliate', to: '#' },
  ],
  'Payment Products': [
    { label: 'Razorpay Pay', to: '#' },
    { label: 'ShopKart Credit', to: '#' },
  ],
  'Let Us Help You': [
    { label: 'Your Account', to: '/profile' },
    { label: 'Your Orders', to: '/orders' },
    { label: 'Returns & Replacements', to: '#' },
    { label: 'Help', to: '#' },
  ],
}

export default function Footer() {
  return (
    <footer className="bg-amazon-blue text-white mt-auto">
      {/* Back to top */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="w-full bg-amazon-navy hover:bg-gray-600 py-3 text-sm font-medium transition"
      >
        Back to top
      </button>

      {/* Links grid */}
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-2 sm:grid-cols-4 gap-8">
        {Object.entries(footerLinks).map(([section, links]) => (
          <div key={section}>
            <h3 className="font-semibold text-sm mb-3">{section}</h3>
            <ul className="space-y-2">
              {links.map(link => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-gray-400 hover:text-white text-sm transition"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="text-xl font-extrabold">
            Shop<span className="text-amazon-orange">Kart</span>
          </Link>

          {/* Copyright */}
          <p className="text-gray-400 text-xs text-center">
            © {new Date().getFullYear()} ShopKart. All rights reserved.
            <br className="sm:hidden" />
            <span className="hidden sm:inline"> · </span>
            Built with ❤️ in India
          </p>

          {/* Social */}
          <div className="flex gap-4">
            {[FiGithub, FiTwitter, FiInstagram, FiFacebook].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="text-gray-400 hover:text-white transition"
              >
                <Icon className="text-lg" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
