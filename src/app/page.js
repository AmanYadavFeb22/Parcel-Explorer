import { createClient } from '@/lib/supabase/server';
import ParcelExplorerClient from '@/components/parcel-explorer-client';

export default async function Home() {
  // Fetch parcels from Supabase
  const supabase = await createClient();
  
  const { data: parcels, error } = await supabase
    .from('parcels_common_fields')
    .select('*');
    
  if (error) {
    console.error('Error fetching parcels:', error);
    return [];
  }
  
  console.log('Parcels:', parcels);

  return <ParcelExplorerClient parcels={parcels} />;
}