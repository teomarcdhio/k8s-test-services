interface MenuNavListProps {
  activeService: string;
  onSelect: (service: string) => void;
}

const services = [
  { id: 'time', label: 'Time Service' },
  { id: 'random-post', label: 'Random Post Service' },
  { id: 'message', label: 'Message Service' },
];

export default function MenuNavList({ activeService, onSelect }: MenuNavListProps) {
  return (
    <nav className="mb-8" aria-label="Service navigation">
      <ul className="flex flex-wrap justify-center gap-4">
        {services.map((service) => (
          <li key={service.id}>
            <button
              onClick={() => onSelect(service.id)}
              className={`rounded-lg px-6 py-3 font-medium transition-colors ${
                activeService === service.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-blue-50 border border-gray-200'
              }`}
            >
              {service.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}