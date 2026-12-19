
'use client';

import { useState } from 'react';
import {
  ComplaintCategory,
  LocationData,
  ComplaintFormData
} from '../types/complaint';

interface ComplaintFormProps {
  onSubmit: (data: ComplaintFormData) => void;
  initialData?: Partial<ComplaintFormData>;
}

const categories: ComplaintCategory[] = [
  'Damaged Roads',
  'Blocked Drainage',
  'Waste and Refuse',
  'Broken Streetlights',
  'Burst Water Pipes',
  'Other'
];

const communitiesByLga: Record<string, string[]> = {
  'Asa': ['Afon', 'Ogbondoroko', 'Laduba', 'Aboto', 'Balah', 'Eyenkorin', 'Pampo', 'Ogele', 'Olowokere'],
  'Baruten': ['Kosubosu', 'Okuta', 'Ilesha-Baruba', 'Gwanara', 'Chikanda', 'Yashikira'],
  'Edu': ['Lafiagi', 'Tsaragi', 'Tsonga', 'Bacita', 'Yikpata', 'Gbugbu', 'Lema', 'Puta'],
  'Ekiti': ['Araromi Opin', 'Osi', 'Isapa', 'Obbo-Aiyegunle', 'Obbo-Ile', 'Eruku', 'Epe-Opin'],
  'Ifelodun': ['Igbaja', 'Oke-Ode', 'Agunjin', 'Ile-Ire', 'Ora', 'Oro-Ago', 'Omupo', 'Share', 'Idofian', 'Babanloma'],
  'Ilorin East': ['Oke-Oyi', 'Iponrin', 'Apado', 'Panada-Agbeyangi', 'Ile-Apa', 'Lajiki', 'Elesin-Meta'],
  'Ilorin South': ['Fufu', 'Ilota', 'Gaa-Akanbi', 'Kangile', 'Gaa Osibi', 'Omode', 'Tanke', 'Fate', 'Pipeline Junction', 'Sango', 'Post Office (Igboro)'],
  'Ilorin West': ['Egbejila', 'Warrah Osin', 'Aremu', 'Ogidi', 'Oloje', 'Bani', 'Adewole', 'Baboko', 'Ajikobi', 'Oko-Erin'],
  'Irepodun': ['Omu-Aran', 'Arandun', 'Oro', 'Esie', 'Ijan', 'Ajase-Ipo', 'Oko', 'Iludun', 'Agbamu', 'Sanmora'],
  'Isin': ['Isanlu-Isin', 'Ijara-Isin', 'Edidi', 'Oke-Onigbin', 'Iwo', 'Owu-Isin', 'Olla', 'Alla'],
  'Kaiama': ['Kaiama', 'Banni', 'Kemanji', 'Kanikoro', 'Adena', 'Aboki', 'Woro', 'Kugiji'],
  'Moro': ['Bode-Saadu', 'Ipaiye', 'Lanwa', 'Ejidongari', 'Olooru', 'Malete', 'Jebba', 'Arobadi'],
  'Offa': ['Offa', 'Adeleke', 'Igbewere', 'Igbadu'],
  'Oke Ero': ['Iloffa', 'Odo-Owa', 'Ayedun', 'Idofin', 'Ekan'],
  'Oyun': ['Erin-Ile', 'Ira', 'Igosun', 'Ojoku', 'Igbona', 'Inaja', 'Ikotun', 'Ijagbo', 'Ipee'],
  'Patigi': ['Patigi', 'Lafiagi', 'Gbaradogi', 'Kpada', 'Lade']
};

const kwaraLgas = Object.keys(communitiesByLga);

const normalise = (value: string) =>
  value
    .toLowerCase()
    .replace(/\blga\b/g, '')
    .replace(/local government area/g, '')
    .replace(/[^a-z0-9]/g, '')
    .trim();

const findKwaraLga = (address: Record<string, string>): string => {
  const possibleValues = [
    address.county,
    address.municipality,
    address.city_district,
    address.district,
    address.state_district
  ].filter((value): value is string => Boolean(value));

  for (const value of possibleValues) {
    const match = kwaraLgas.find(
      lga => normalise(lga) === normalise(value)
    );

    if (match) return match;
  }

  return '';
};

export default function ComplaintForm({ onSubmit, initialData }: ComplaintFormProps) {
  const [category, setCategory] = useState<ComplaintCategory>(
    initialData?.category || 'Damaged Roads'
  );

  const [description, setDescription] = useState(initialData?.description || '');

  const [location, setLocation] = useState<LocationData>(
    initialData?.location || {
      state: 'Kwara',
      lga: '',
      town: '',
      landmark: ''
    }
  );

  const [photo, setPhoto] = useState<File | null>(initialData?.photo || null);
  const [useGeolocation, setUseGeolocation] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [locationMessage, setLocationMessage] = useState('');

  const updateLocation = (field: keyof LocationData, value: string) => {
    setLocation(previous => ({ ...previous, [field]: value }));
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Your browser does not support location detection. Please enter your location manually.');
      return;
    }

    setLoadingLocation(true);
    setLocationError('');
    setLocationMessage('');

    navigator.geolocation.getCurrentPosition(
      async position => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        setLocation(previous => ({
          ...previous,
          latitude,
          longitude,
          locationAddress: ''
        }));

        setUseGeolocation(true);

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1`
          );

          if (!response.ok) {
            throw new Error('Address lookup failed');
          }

          const result = await response.json();
          const address = result.address || {};
          const readableAddress = result.display_name || '';

          const detectedLga = findKwaraLga(address);

          const detectedTown =
            address.suburb ||
            address.neighbourhood ||
            address.village ||
            address.town ||
            address.city ||
            address.hamlet ||
            '';

          const detectedState = address.state || '';

          setLocation(previous => ({
            ...previous,
            state: detectedState.toLowerCase().includes('kwara')
              ? 'Kwara'
              : previous.state,
            lga: detectedLga || previous.lga,
            town: detectedTown || previous.town,
            latitude,
            longitude,
            locationAddress: readableAddress
          }));

          if (detectedLga) {
            setLocationMessage(`We identified ${detectedLga} from your location. Please confirm the details.`);
          } else {
            setLocationMessage('Your coordinates were captured, but we could not confidently identify your LGA. You can enter your location details manually.');
          }
        } catch {
          setLocation(previous => ({
            ...previous,
            latitude,
            longitude,
            locationAddress: ''
          }));

          setLocationMessage('Your coordinates were captured, but the address could not be identified. Please enter your location details manually.');
        } finally {
          setLoadingLocation(false);
        }
      },
      error => {
        const message =
          error.code === error.PERMISSION_DENIED
            ? 'Location permission was denied. You can still enter your location manually.'
            : 'We could not access your current location. Please enter it manually.';

        setLocationError(message);
        setLoadingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const hasCoordinates =
      location.latitude !== undefined &&
      location.longitude !== undefined;

    if (!location.town.trim() && !location.landmark.trim() && !hasCoordinates) {
      setLocationError('Please provide at least a town, community, nearby landmark or use your current location.');
      return;
    }

    setLocationError('');

    onSubmit({
      category,
      description,
      location,
      photo,
      useGeolocation
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-semibold text-slate-900 mb-2">
          Type of Problem
        </label>

        <select
          value={category}
          onChange={event => setCategory(event.target.value as ComplaintCategory)}
          className="w-full rounded-md border border-slate-300 bg-white p-3 text-slate-900"
          required
        >
          {categories.map(item => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-900 mb-2">
          Describe the Problem
        </label>

        <textarea
          value={description}
          onChange={event => setDescription(event.target.value)}
          placeholder="Describe what happened, how serious it is, and how it affects the community."
          rows={5}
          minLength={15}
          required
          className="w-full rounded-md border border-slate-300 bg-white p-3 text-slate-900 placeholder:text-slate-500"
        />
      </div>

      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-slate-900">
            Where is the problem?
          </h3>

          <p className="mt-1 text-sm text-slate-600">
            You do not need to know your LGA. Use your current location or enter the details you know.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-800 mb-1">
            State
          </label>

          <input
            value={location.state}
            onChange={event => updateLocation('state', event.target.value)}
            placeholder="Enter state"
            required
            className="w-full rounded-md border border-slate-300 bg-white p-3 text-slate-900 placeholder:text-slate-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-800 mb-1">
            Local Government Area
            <span className="ml-1 font-normal text-slate-500">(Optional)</span>
          </label>

          <select
            value={location.lga}
            onChange={event => {
              setLocation(previous => ({
                ...previous,
                lga: event.target.value
              }));
            }}
            className="w-full rounded-md border border-slate-300 bg-white p-3 text-slate-900"
          >
            <option value="">I don&apos;t know my LGA</option>

            {kwaraLgas.map(lga => (
              <option key={lga} value={lga}>{lga}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-800 mb-1">
            Town or Community
            <span className="ml-1 font-normal text-slate-500">(Optional)</span>
          </label>

          <input
            value={location.town}
            onChange={event => updateLocation('town', event.target.value)}
            placeholder="e.g. Tanke, Sango, Malete, Offa"
            className="w-full rounded-md border border-slate-300 bg-white p-3 text-slate-900 placeholder:text-slate-500"
          />

          {location.lga && communitiesByLga[location.lga] && (
            <p className="mt-1 text-xs text-slate-500">
              Communities in {location.lga}: {communitiesByLga[location.lga].slice(0, 5).join(', ')} and others.
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-800 mb-1">
            Street or Nearby Landmark
            <span className="ml-1 font-normal text-slate-500">(Optional)</span>
          </label>

          <input
            value={location.landmark}
            onChange={event => updateLocation('landmark', event.target.value)}
            placeholder="e.g. Tanke Junction, near the market"
            className="w-full rounded-md border border-slate-300 bg-white p-3 text-slate-900 placeholder:text-slate-500"
          />
        </div>

        <button
          type="button"
          onClick={getCurrentLocation}
          disabled={loadingLocation}
          className="rounded-md border border-green-700 bg-white px-4 py-3 font-medium text-green-800 hover:bg-green-50 disabled:opacity-60"
        >
          {loadingLocation ? 'Getting your location...' : 'Use My Current Location'}
        </button>

        <p className="text-xs text-slate-500">
          Your browser may ask for permission. Location access is optional, and you can report an issue without it.
        </p>

        {locationMessage && (
          <div className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-900">
            {locationMessage}
          </div>
        )}

        {location.latitude !== undefined && location.longitude !== undefined && (
          <div className="rounded-md bg-green-50 p-3 text-sm text-green-900">
            <p className="font-semibold">Current location captured</p>

            <p className="mt-1">
              {location.locationAddress || 'Readable address unavailable. You can still provide the location manually.'}
            </p>

            <p className="mt-2 text-xs text-green-800">
              GPS coordinates: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
            </p>

            <p className="mt-1 text-xs text-green-800">
              Please confirm that this is the location of the reported problem.
            </p>
          </div>
        )}

        {locationError && (
          <p className="text-sm text-red-700">{locationError}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-900 mb-2">
          Photo Evidence (Optional)
        </label>

        <input
          type="file"
          accept="image/*"
          onChange={event => setPhoto(event.target.files?.[0] || null)}
          className="w-full rounded-md border border-slate-300 bg-white p-3 text-slate-900"
        />

        {photo && (
          <p className="mt-2 text-sm text-slate-600">{photo.name}</p>
        )}
      </div>

      <div className="rounded-md border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950">
        Your report will be reviewed before it is saved. Accessly does not automatically send complaints to government agencies.
      </div>

      <button
        type="submit"
        className="w-full rounded-md bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800"
      >
        Review My Complaint
      </button>
    </form>
  );
}

