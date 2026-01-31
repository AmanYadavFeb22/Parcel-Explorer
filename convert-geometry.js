const { createClient } = require('@supabase/supabase-js');

// Supabase configuration - using your existing credentials
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://kguomsiicgohjlsjaces.supabase.co';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_ZcbazSzAKWxJYeLbmAbPdg_mnRxAsmh';

const supabase = createClient(supabaseUrl, supabaseKey);

async function convertGeometry() {
  console.log('🔄 Starting geometry conversion from GeoJSON strings to PostGIS...');
  
  try {
    // First, let's check how many records have GeoJSON strings
    const { count, error: countError } = await supabase
      .from('parcels_common_fields')
      .select('*', { count: 'exact', head: true })
      .not('geometry', 'is', null);
    
    if (countError) {
      console.error('❌ Error counting records:', countError.message);
      return;
    }
    
    console.log(`📊 Found ${count} records with geometry data to convert`);
    
    // Execute the conversion SQL
    console.log('Executing conversion SQL...');
    
    const { data, error } = await supabase
      .rpc('execute_sql', {
        sql: `
          UPDATE parcels_common_fields 
          SET geometry = ST_SetSRID(ST_GeomFromGeoJSON(geometry::json), 4326) 
          WHERE geometry IS NOT NULL 
          AND geometry != 'null' 
          AND geometry != ''
        `
      });
    
    if (error) {
      console.error('❌ Error executing conversion:', error.message);
      console.log('\n🔧 Manual SQL to run in Supabase SQL Editor:');
      console.log(`
UPDATE parcels_common_fields 
SET geometry = ST_SetSRID(ST_GeomFromGeoJSON(geometry::json), 4326) 
WHERE geometry IS NOT NULL 
AND geometry != 'null' 
AND geometry != '';
      `);
      return;
    }
    
    console.log('✅ Geometry conversion completed successfully!');
    
    // Verify the conversion
    console.log('🔍 Verifying conversion results...');
    
    const { data: verification, error: verifyError } = await supabase
      .from('parcels_common_fields')
      .select('id, geometry')
      .not('geometry', 'is', null)
      .limit(3);
    
    if (!verifyError && verification && verification.length > 0) {
      console.log('✅ Sample converted geometries:');
      verification.forEach(record => {
        console.log(`   ID: ${record.id}, Geometry type: ${typeof record.geometry}`);
      });
    }
    
  } catch (err) {
    console.error('💥 Unexpected error:', err.message);
    console.log('\n🔧 Manual SQL to run in Supabase SQL Editor:');
    console.log(`
UPDATE parcels_common_fields 
SET geometry = ST_SetSRID(ST_GeomFromGeoJSON(geometry::json), 4326) 
WHERE geometry IS NOT NULL 
AND geometry != 'null' 
AND geometry != '';
    `);
  }
}

console.log('🔧 Geometry Conversion Tool');
console.log('========================');
convertGeometry().then(() => {
  console.log('\n✨ Process completed!');
}).catch(err => {
  console.error('💥 Fatal error:', err);
  process.exit(1);
});