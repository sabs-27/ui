/**
 * ADMIN HANDLERS - CAROUSEL MANAGEMENT
 */
import { jsonResponse } from '../utils/responseHelpers.js';

/**
 * GET /api/carousel
 * Returns all active carousel cards
 */
export async function handleGetCarouselCards(request, env, corsHeaders) {
    const { results } = await env.DB.prepare(`
        SELECT * FROM carousel_cards 
        WHERE is_active = 1 
        ORDER BY display_order ASC
    `).all();

    return jsonResponse({ cards: results }, 200, corsHeaders);
}

/**
 * GET /api/admin/carousel
 * Admin view: returns all carousel cards including inactive ones
 */
export async function handleAdminGetCarouselCards(request, env, corsHeaders) {
    const { results } = await env.DB.prepare(`
        SELECT * FROM carousel_cards 
        ORDER BY display_order ASC
    `).all();

    return jsonResponse({ cards: results }, 200, corsHeaders);
}

/**
 * POST /api/admin/carousel
 * Create a new carousel card
 */
export async function handleAdminAddCarouselCard(data, env, corsHeaders) {
    const { title, description, icon_class, color_hex, target_type, target_id, display_order } = data;

    if (!title || !target_type || !target_id) {
        return jsonResponse({ error: 'Title, target_type, and target_id are required' }, 400, corsHeaders);
    }

    const result = await env.DB.prepare(`
        INSERT INTO carousel_cards (title, description, icon_class, color_hex, target_type, target_id, display_order)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(title, description || '', icon_class || 'fas fa-book', color_hex || '#3b82f6', target_type, target_id, display_order || 0).run();

    return jsonResponse({ success: true, id: result.meta.last_row_id }, 201, corsHeaders);
}

/**
 * PUT /api/admin/carousel
 * Update an existing carousel card
 */
export async function handleAdminUpdateCarouselCard(data, env, corsHeaders) {
    const { id, title, description, icon_class, color_hex, target_type, target_id, display_order, is_active } = data;

    if (!id) {
        return jsonResponse({ error: 'ID is required' }, 400, corsHeaders);
    }

    await env.DB.prepare(`
        UPDATE carousel_cards 
        SET title = COALESCE(?, title),
            description = COALESCE(?, description),
            icon_class = COALESCE(?, icon_class),
            color_hex = COALESCE(?, color_hex),
            target_type = COALESCE(?, target_type),
            target_id = COALESCE(?, target_id),
            display_order = COALESCE(?, display_order),
            is_active = COALESCE(?, is_active)
        WHERE id = ?
    `).bind(title, description, icon_class, color_hex, target_type, target_id, display_order, is_active, id).run();

    return jsonResponse({ success: true }, 200, corsHeaders);
}

/**
 * DELETE /api/admin/carousel/:id
 * Permanently delete a carousel card
 */
export async function handleAdminDeleteCarouselCard(id, env, corsHeaders) {
    await env.DB.prepare('DELETE FROM carousel_cards WHERE id = ?').bind(id).run();
    return jsonResponse({ success: true }, 200, corsHeaders);
}

/**
 * POST /api/admin/carousel/reorder
 * Bulk update display_order for carousel cards
 */
export async function handleAdminReorderCarouselCards(data, env, corsHeaders) {
    const { orders } = data; // Array of { id, display_order }

    if (!Array.isArray(orders)) {
        return jsonResponse({ error: 'Orders must be an array' }, 400, corsHeaders);
    }

    const statements = orders.map(item => 
        env.DB.prepare('UPDATE carousel_cards SET display_order = ? WHERE id = ?').bind(item.display_order, item.id)
    );

    await env.DB.batch(statements);

    return jsonResponse({ success: true }, 200, corsHeaders);
}
