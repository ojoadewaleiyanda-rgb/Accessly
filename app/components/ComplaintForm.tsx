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
  'Patigi': ['Patigi', 'Lafiagi', 'Gbaradogi', 'Kpada', ' Lade']
};

const kwaraLgas = Object.keys(communitiesByLga);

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

  const updateLocation = (field: keyof LocationData, value: string) => {
    setLocation(previous => ({ ...previous, [field]: value }));
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by this browser.');
      return;
    }

    setLoadingLocation(true);
    setLocationError('');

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
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );

          if (!response.ok) throw new Error('Address lookup failed');

          const result = await response.json();
          const readableAddress = result.display_name || '';

          setLocation(previous => ({
            ...previous,
            locationAddress: readableAddress
          }));
        } catch {
          setLocation(previous => ({
            ...previous,
            locationAddress: ''
          }));
        } finally {
          setLoadingLocation(false);
        }
      },
      () => {
        setLocationError('Unable to get your location. Please enter it manually.');
        setLoadingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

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
        <label className="block text-sm font-semibold text-navy-900 mb-2">
          Type of Problem
        </label>
        <select
          value={category}
          onChange={event => setCategory(event.target.value as ComplaintCategory)}
          className="w-full rounded-md border border-gray-300 p-3"
          required
        >
          {categories.map(item => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-navy-900 mb-2">
          Describe the Problem
        </label>
        <textarea
          value={description}
          onChange={event => setDescription(event.target.value)}
          placeholder="Describe what happened, how serious it is, and how it affects the community."
          rows={5}
          minLength={15}
          required
          className="w-full rounded-md border border-gray-300 p-3"
        />
      </div>

      <div className="space-y-4">
        <h3 className="font-semibold text-navy-900">Where is the problem?</h3>

        <div>
          <label className="block text-sm mb-1">State</label>
          <input
            value={location.state}
            onChange={event => updateLocation('state', event.target.value)}
            required
            className="w-full rounded-md border border-gray-300 p-3"
          />
        </div>

        <div>
          <label className="block text-sm mb-1">Local Government Area</label>
          <select
            value={location.lga}
            onChange={event => setLocation(previous => ({ ...previous, lga: event.target.value, town: '' }))}
            required
            className="w-full rounded-md border border-gray-300 p-3"
          >
            <option value="">Select your LGA</option>
            {kwaraLgas.map(lga => (
              <option key={lga} value={lga}>{lga}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm mb-1">Town or Community</label>
          <select
            value={location.town}
            onChange={event => updateLocation('town', event.target.value)}
            required
            disabled={!location.lga}
            className="w-full rounded-md border border-gray-300 p-3 disabled:bg-gray-100"
          >
            <option value="">Select town or community</option>
            {(communitiesByLga[location.lga] || []).map(town => (
              <option key={town} value={town}>{town}</option>
            ))}
            <option value="Other / Not listed">Other / Not listed</option>
          </select>
        </div>

        <div>
          <label className="block text-sm mb-1">Street or Nearby Landmark</label>
          <input
            value={location.landmark}
            onChange={event => updateLocation('landmark', event.target.value)}
            placeholder="Describe the exact area or nearest landmark"
            required
            className="w-full rounded-md border border-gray-300 p-3"
          />
        </div>

        <button
          type="button"
          onClick={getCurrentLocation}
          disabled={loadingLocation}
          className="rounded-md border border-green-600 px-4 py-2 text-green-700 hover:bg-green-50"
        >
          {loadingLocation ? 'Getting location...' : 'Use My Current Location'}
        </button>

        {location.latitude !== undefined && location.longitude !== undefined && (
          <div className="rounded-md bg-green-50 p-3 text-sm text-green-800">
            <p className="font-semibold">Current location captured</p>
            <p className="mt-1">
              {location.locationAddress || 'Readable address unavailable. Please use the location fields above to describe the area.'}
            </p>
            <p className="mt-2 text-xs text-green-700">
              GPS coordinates: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
            </p>
            <p className="mt-1 text-xs">Please confirm that this is the location of the reported problem.</p>
          </div>
        )}

        {locationError && (
          <p className="text-sm text-red-600">{locationError}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-semibold text-navy-900 mb-2">
          Photo Evidence (Optional)
        </label>
        <input
          type="file"
          accept="image/*"
          onChange={event => setPhoto(event.target.files?.[0] || null)}
          className="w-full rounded-md border border-gray-300 p-3"
        />
        {photo && (
          <p className="mt-2 text-sm text-gray-600">{photo.name}</p>
        )}
      </div>

      <div className="rounded-md bg-blue-50 p-4 text-sm text-blue-900">
        Your report will be reviewed before it is saved. Accessly does not automatically send complaints to government agencies.
      </div>

      <button
        type="submit"
        className="w-full rounded-md bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700"
      >
        Review My Complaint
      </button>
    </form>
  );
}

