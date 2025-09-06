
'use server';
/**
 * @fileOverview A service for interacting with the NASA FIRMS API.
 * 
 * - getActiveFiresByLocation - Fetches the count of active fire hotspots for a given location.
 */

import { format } from "date-fns";

const FIRMS_API_URL = 'https://firms.modaps.eosdis.nasa.gov/api/area/csv';
// Note: This is a publicly available map key for the VIIRS S-NPP data source.
// It is not a sensitive secret.
const FIRMS_MAP_KEY = '5f4c5496461a3848380e5a9532591694'; 
const SOURCE = 'VIIRS_SNPP_NRT';
const SEARCH_RADIUS_KM = 50; // Search within a 50km radius of the user's location

interface FirmsParams {
    latitude: number;
    longitude: number;
}

/**
 * Calculates a bounding box for a given point and radius.
 * @param lat - Latitude of the center point.
 * @param lon - Longitude of the center point.
 * @param radius - Radius in kilometers.
 * @returns An object with minLat, minLon, maxLat, maxLon.
 */
function getBoundingBox(lat: number, lon: number, radius: number) {
    const R = 6371; // Earth's radius in kilometers
    const latRad = lat * (Math.PI / 180);
    const lonRad = lon * (Math.PI / 180);
    
    const latDelta = radius / R;
    const lonDelta = radius / (R * Math.cos(latRad));

    const minLat = (lat - latDelta * (180 / Math.PI)).toFixed(4);
    const maxLat = (lat + latDelta * (180 / Math.PI)).toFixed(4);
    const minLon = (lon - lonDelta * (180 / Math.PI)).toFixed(4);
    const maxLon = (lon + lonDelta * (180 / Math.PI)).toFixed(4);

    return `${minLon},${minLat},${maxLon},${maxLat}`;
}

export async function getActiveFiresByLocation({ latitude, longitude }: FirmsParams): Promise<number> {
    console.log("FIRMS service is in 'normal' mode, returning 0 fires.");
    return 0; // Return 0 to simulate a normal state with no active fires.

    /*
    // Original live API call logic is commented out below to enforce the "normal" state.
    const today = format(new Date(), 'yyyy-MM-dd');
    const boundingBox = getBoundingBox(latitude, longitude, SEARCH_RADIUS_KM);
    
    // The API URL for a specific area, source, and date.
    const requestUrl = `${FIRMS_API_URL}/${FIRMS_MAP_KEY}/${SOURCE}/${boundingBox}/1/${today}`;
    
    try {
        const response = await fetch(requestUrl, { cache: 'no-store' });

        if (!response.ok) {
            // If the API returns an error, log it and return 0 fires.
            console.error(`FIRMS API request failed with status: ${response.status}`);
            const errorText = await response.text();
            console.error('FIRMS API Error:', errorText);
            return 0;
        }

        const csvText = await response.text();
        
        // The first line is the header, so we subtract 1 from the line count.
        // If the response is empty or just the header, it means no fires were found.
        const lines = csvText.trim().split('\n');
        const fireCount = lines.length > 1 ? lines.length - 1 : 0;
        
        console.log(`FIRMS API: Found ${fireCount} active fires near (${latitude}, ${longitude})`);
        return fireCount;

    } catch (error) {
        console.error("An error occurred while fetching data from FIRMS API:", error);
        // In case of a network error or other exception, return 0 as a safe fallback.
        return 0;
    }
    */
}
