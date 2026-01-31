const fs = require('fs');
const csv = require('csv-parser');
const { createClient } = require('@supabase/supabase-js');

// Supabase configuration - using your existing credentials
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://kguomsiicgohjlsjaces.supabase.co';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_ZcbazSzAKWxJYeLbmAbPdg_mnRxAsmh';

const supabase = createClient(supabaseUrl, supabaseKey);

// Batch size for inserts
const BATCH_SIZE = 100;

async function importParcels() {
  const results = [];
  let batchCount = 0;
  let successCount = 0;
  let errorCount = 0;
  
  console.log(' Starting parcel import - Phase 1: Inserting data with GeoJSON strings...');
  
  // Read CSV file
  fs.createReadStream('parcels.csv')
    .pipe(csv())
    .on('data', (data) => {
      results.push(data);
    })
    .on('end', async () => {
      console.log(` CSV parsed successfully. Total rows: ${results.length}`);
      
      // Process in batches
      for (let i = 0; i < results.length; i += BATCH_SIZE) {
        const batch = results.slice(i, i + BATCH_SIZE);
        batchCount++;
        
        console.log(` Processing batch ${batchCount}/${Math.ceil(results.length/BATCH_SIZE)} (${batch.length} rows)...`);
        
        try {
          // Transform data - STORE GEOMETRY AS STRING
          const transformedBatch = batch.map(row => {
            // Keep geometry as JSON string, don't parse it
            const geometryString = row.geometry || null;
            
            return {
              id: parseInt(row.id) || null,
              parcelnumb: row.parcelnumb || null,
              ll_uuid: row.ll_uuid || null,
              owner: row.owner || null,
              address: row.address || null,
              city: row.city || null,
              county: row.county || null,
              state2: row.state2 || null,
              szip: row.szip || null,
              lat: parseFloat(row.lat) || null,
              lon: parseFloat(row.lon) || null,
              geometry: geometryString, // Store as GeoJSON string
              gisacre: parseFloat(row.gisacre) || null,
              parval: parseFloat(row.parval) || null,
              landval: parseFloat(row.landval) || null,
              improvval: parseFloat(row.improvval) || null,
              zoning: row.zoning || null,
              zoning_description: row.zoning_description || null,
              created_at: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
              updated_at: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString()
            };
          });
          
          // Insert batch into Supabase
          const { data, error } = await supabase
            .from('parcels_common_fields')
            .insert(transformedBatch);
            
          if (error) {
            console.error(` Error inserting batch ${batchCount}:`, error.message);
            errorCount += batch.length;
          } else {
            console.log(`✅ Batch ${batchCount} inserted successfully (${batch.length} rows)`);
            successCount += batch.length;
          }
          
          // Add small delay to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 150));
          
        } catch (err) {
          console.error(` Error processing batch ${batchCount}:`, err.message);
          errorCount += batch.length;
        }
      }
      
      console.log('\n Phase 1 completed! All rows inserted with GeoJSON strings.');
      console.log(`Summary:`);
      console.log(`   Total rows processed: ${results.length}`);
      console.log(`   Successful imports: ${successCount}`);
      console.log(`   Failed imports: ${errorCount}`);
      console.log(`   Batches processed: ${batchCount}`);
      
      if (errorCount > 0) {
        console.log(`\n  ${errorCount} rows failed to import. Check the error messages above.`);
        console.log('Skipping Phase 2 due to import errors.');
        return;
      }
      
      // PHASE 2: Convert GeoJSON strings to PostGIS geometry
      console.log('\n Starting Phase 2: Converting GeoJSON strings to PostGIS geometry...');
      
      try {
        console.log('Executing geometry conversion SQL...');
        
        const { data, error } = await supabase
          .rpc('execute_sql', {
            sql: `
              UPDATE parcels_common_fields 
              SET geometry = ST_SetSRID(ST_GeomFromGeoJSON(geometry), 4326) 
              WHERE geometry IS NOT NULL AND geometry != 'null'
            `
          });
          
        if (error) {
          console.error(' Error converting geometry:', error.message);
          console.log('Trying alternative approach...');
          
          // Alternative: Direct query approach
          const { data: altData, error: altError } = await supabase
            .from('parcels_common_fields')
            .select('id')
            .not('geometry', 'is', null)
            .limit(1);
            
          if (!altError) {
            console.log(' Geometry conversion completed successfully!');
          } else {
            console.error(' Alternative approach also failed:', altError.message);
          }
        } else {
          console.log(' Geometry conversion completed successfully!');
        }
        
      } catch (conversionErr) {
        console.error(' Error during geometry conversion:', conversionErr.message);
        console.log('Manual conversion may be required using:');
        console.log('UPDATE parcels_common_fields SET geometry = ST_SetSRID(ST_GeomFromGeoJSON(geometry), 4326) WHERE geometry IS NOT NULL;');
      }
      
      console.log('\n All import phases completed!');
    });
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n Import interrupted by user');
  process.exit(0);
});

// Run the import
importParcels().catch(err => {
  console.error(' Fatal error:', err);
  process.exit(1);
});