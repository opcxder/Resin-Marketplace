"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var createClient = require('@supabase/supabase-js').createClient;
var supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
var supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Missing Supabase environment variables');
}
var supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});
function seedDatabase() {
    return __awaiter(this, void 0, void 0, function () {
        var testEmails, _loop_1, _i, testEmails_1, email, categories, _a, regularUser, regularError, _b, brandUser, brandError, featuredArtist1, featuredArtist2, brand, artworks, insertedArtworks, marketplaceArtworks, featuredArtworks, featuredArtists, error_1;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    _c.trys.push([0, 31, , 32]);
                    console.log('Starting database cleanup...');
                    testEmails = [
                        'rajguptamars@gmail.com',
                        'rani.roy.queen@gmail.com',
                        'featured.artist1@example.com',
                        'featured.artist2@example.com'
                    ];
                    _loop_1 = function (email) {
                        var users, existingUser;
                        return __generator(this, function (_d) {
                            switch (_d.label) {
                                case 0: return [4 /*yield*/, supabase.auth.admin.listUsers()];
                                case 1:
                                    users = (_d.sent()).data;
                                    existingUser = users.users.find(function (user) { return user.email === email; });
                                    if (!existingUser) return [3 /*break*/, 3];
                                    console.log("Deleting existing user: ".concat(email));
                                    return [4 /*yield*/, supabase.auth.admin.deleteUser(existingUser.id)];
                                case 2:
                                    _d.sent();
                                    _d.label = 3;
                                case 3: return [2 /*return*/];
                            }
                        });
                    };
                    _i = 0, testEmails_1 = testEmails;
                    _c.label = 1;
                case 1:
                    if (!(_i < testEmails_1.length)) return [3 /*break*/, 4];
                    email = testEmails_1[_i];
                    return [5 /*yield**/, _loop_1(email)];
                case 2:
                    _c.sent();
                    _c.label = 3;
                case 3:
                    _i++;
                    return [3 /*break*/, 1];
                case 4:
                    // Clear existing data
                    console.log('Clearing existing data...');
                    return [4 /*yield*/, supabase.from('artwork_comments').delete().neq('id', 0)];
                case 5:
                    _c.sent();
                    return [4 /*yield*/, supabase.from('artwork_likes').delete().neq('id', 0)];
                case 6:
                    _c.sent();
                    return [4 /*yield*/, supabase.from('artworks').delete().neq('id', 0)];
                case 7:
                    _c.sent();
                    return [4 /*yield*/, supabase.from('brand_artists').delete().neq('id', 0)];
                case 8:
                    _c.sent();
                    return [4 /*yield*/, supabase.from('brands').delete().neq('id', 0)];
                case 9:
                    _c.sent();
                    return [4 /*yield*/, supabase.from('artwork_categories').delete().neq('id', 0)];
                case 10:
                    _c.sent();
                    return [4 /*yield*/, supabase.from('featured_artworks').delete().neq('id', 0)];
                case 11:
                    _c.sent();
                    return [4 /*yield*/, supabase.from('featured_artists').delete().neq('id', 0)];
                case 12:
                    _c.sent();
                    return [4 /*yield*/, supabase.from('marketplace_artworks').delete().neq('id', 0)];
                case 13:
                    _c.sent();
                    console.log('Creating categories...');
                    return [4 /*yield*/, supabase
                            .from('artwork_categories')
                            .insert([
                            {
                                name: 'Digital Art',
                                slug: 'digital-art',
                                description: 'Digital artwork and illustrations'
                            },
                            {
                                name: 'Photography',
                                slug: 'photography',
                                description: 'Professional photography'
                            },
                            {
                                name: '3D Models',
                                slug: '3d-models',
                                description: 'Three-dimensional digital models'
                            },
                            {
                                name: 'Paintings',
                                slug: 'paintings',
                                description: 'Traditional and digital paintings'
                            },
                            {
                                name: 'Mixed Media',
                                slug: 'mixed-media',
                                description: 'Artwork combining multiple mediums'
                            }
                        ])
                            .select()];
                case 14:
                    categories = (_c.sent()).data;
                    console.log('Creating users...');
                    return [4 /*yield*/, supabase.auth.admin.createUser({
                            email: 'rajguptamars@gmail.com',
                            password: 'Qwertyuiop',
                            user_metadata: {
                                full_name: 'Raj Gupta',
                                role: 'user'
                            }
                        })];
                case 15:
                    _a = _c.sent(), regularUser = _a.data, regularError = _a.error;
                    return [4 /*yield*/, supabase.auth.admin.createUser({
                            email: 'rani.roy.queen@gmail.com',
                            password: 'Qwertyuiop',
                            user_metadata: {
                                full_name: 'Rani Roy',
                                role: 'brand'
                            }
                        })
                        // Create featured artists
                    ];
                case 16:
                    _b = _c.sent(), brandUser = _b.data, brandError = _b.error;
                    return [4 /*yield*/, supabase.auth.admin.createUser({
                            email: 'featured.artist1@example.com',
                            password: 'Qwertyuiop',
                            user_metadata: {
                                full_name: 'Maya Chen',
                                role: 'user'
                            }
                        })];
                case 17:
                    featuredArtist1 = (_c.sent()).data;
                    return [4 /*yield*/, supabase.auth.admin.createUser({
                            email: 'featured.artist2@example.com',
                            password: 'Qwertyuiop',
                            user_metadata: {
                                full_name: 'Alex Rivera',
                                role: 'user'
                            }
                        })];
                case 18:
                    featuredArtist2 = (_c.sent()).data;
                    if (regularError || brandError) {
                        console.error('Error creating users:', regularError || brandError);
                        return [2 /*return*/];
                    }
                    console.log('Creating brand...');
                    return [4 /*yield*/, supabase
                            .from('brands')
                            .insert({
                            name: 'Mars Creative Studio',
                            slug: 'mars-creative-studio',
                            description: 'A creative studio specializing in digital art and mixed media',
                            logo_url: 'https://picsum.photos/200',
                            website_url: 'https://example.com',
                            status: 'approved'
                        })
                            .select()
                            .single()
                        // Link brand to owner
                    ];
                case 19:
                    brand = (_c.sent()).data;
                    if (!(brand && (brandUser === null || brandUser === void 0 ? void 0 : brandUser.user))) return [3 /*break*/, 21];
                    return [4 /*yield*/, supabase
                            .from('brand_artists')
                            .insert({
                            brand_id: brand.id,
                            artist_id: brandUser.user.id,
                            role: 'owner'
                        })];
                case 20:
                    _c.sent();
                    _c.label = 21;
                case 21:
                    console.log('Creating artworks...');
                    if (!((regularUser === null || regularUser === void 0 ? void 0 : regularUser.user) && categories && (featuredArtist1 === null || featuredArtist1 === void 0 ? void 0 : featuredArtist1.user) && (featuredArtist2 === null || featuredArtist2 === void 0 ? void 0 : featuredArtist2.user))) return [3 /*break*/, 30];
                    artworks = [
                        {
                            title: 'Digital Dreamscape',
                            description: 'A surreal digital landscape exploring the boundaries of imagination',
                            artist_id: regularUser.user.id,
                            brand_id: brand === null || brand === void 0 ? void 0 : brand.id,
                            category_id: categories[0].id,
                            media_url: 'https://picsum.photos/800/800?random=1',
                            thumbnail_url: 'https://picsum.photos/400/400?random=1',
                            media_type: 'image',
                            status: 'published',
                            tags: ['surreal', 'landscape', 'digital'],
                            metadata: {
                                dimensions: '3000x2000',
                                medium: 'Digital',
                                year: '2024'
                            }
                        },
                        {
                            title: 'Urban Perspectives',
                            description: 'Contemporary photography capturing city life',
                            artist_id: regularUser.user.id,
                            category_id: categories[1].id,
                            media_url: 'https://picsum.photos/800/800?random=2',
                            thumbnail_url: 'https://picsum.photos/400/400?random=2',
                            media_type: 'image',
                            status: 'published',
                            tags: ['urban', 'photography', 'contemporary'],
                            metadata: {
                                camera: 'Sony A7III',
                                location: 'Downtown',
                                year: '2024'
                            }
                        },
                        // Featured artist 1's artwork
                        {
                            title: 'Neon Dreams',
                            description: 'A vibrant exploration of cyberpunk aesthetics',
                            artist_id: featuredArtist1.user.id,
                            category_id: categories[0].id,
                            media_url: 'https://picsum.photos/800/800?random=3',
                            thumbnail_url: 'https://picsum.photos/400/400?random=3',
                            media_type: 'image',
                            status: 'published',
                            tags: ['cyberpunk', 'neon', 'digital'],
                            metadata: {
                                dimensions: '4000x3000',
                                medium: 'Digital',
                                year: '2024'
                            }
                        },
                        // Featured artist 2's artwork
                        {
                            title: 'Abstract Reality',
                            description: 'A mixed media piece blending traditional and digital techniques',
                            artist_id: featuredArtist2.user.id,
                            category_id: categories[4].id,
                            media_url: 'https://picsum.photos/800/800?random=4',
                            thumbnail_url: 'https://picsum.photos/400/400?random=4',
                            media_type: 'image',
                            status: 'published',
                            tags: ['abstract', 'mixed-media', 'contemporary'],
                            metadata: {
                                dimensions: '2400x2400',
                                medium: 'Mixed Media',
                                year: '2024'
                            }
                        }
                    ];
                    return [4 /*yield*/, supabase
                            .from('artworks')
                            .insert(artworks)
                            .select()
                        // Add marketplace artworks
                    ];
                case 22:
                    insertedArtworks = (_c.sent()).data;
                    if (!insertedArtworks) return [3 /*break*/, 24];
                    marketplaceArtworks = [
                        {
                            artwork_id: insertedArtworks[2].id,
                            price: 299.99,
                            currency: 'USD',
                            status: 'available',
                            edition_size: 10,
                            editions_available: 10
                        },
                        {
                            artwork_id: insertedArtworks[3].id,
                            price: 499.99,
                            currency: 'USD',
                            status: 'available',
                            edition_size: 5,
                            editions_available: 5
                        }
                    ];
                    return [4 /*yield*/, supabase
                            .from('marketplace_artworks')
                            .insert(marketplaceArtworks)];
                case 23:
                    _c.sent();
                    _c.label = 24;
                case 24:
                    if (!insertedArtworks) return [3 /*break*/, 26];
                    featuredArtworks = [
                        {
                            artwork_id: insertedArtworks[2].id,
                            featured_at: new Date().toISOString(),
                            featured_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days from now
                        },
                        {
                            artwork_id: insertedArtworks[3].id,
                            featured_at: new Date().toISOString(),
                            featured_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
                        }
                    ];
                    return [4 /*yield*/, supabase
                            .from('featured_artworks')
                            .insert(featuredArtworks)];
                case 25:
                    _c.sent();
                    _c.label = 26;
                case 26:
                    featuredArtists = [
                        {
                            artist_id: featuredArtist1.user.id,
                            featured_at: new Date().toISOString(),
                            featured_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
                        },
                        {
                            artist_id: featuredArtist2.user.id,
                            featured_at: new Date().toISOString(),
                            featured_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
                        }
                    ];
                    return [4 /*yield*/, supabase
                            .from('featured_artists')
                            .insert(featuredArtists)];
                case 27:
                    _c.sent();
                    console.log('Adding social interactions...');
                    if (!(brandUser === null || brandUser === void 0 ? void 0 : brandUser.user)) return [3 /*break*/, 30];
                    return [4 /*yield*/, supabase
                            .from('artwork_likes')
                            .insert([
                            {
                                artwork_id: insertedArtworks[0].id,
                                user_id: brandUser.user.id
                            }
                        ])];
                case 28:
                    _c.sent();
                    return [4 /*yield*/, supabase
                            .from('artwork_comments')
                            .insert([
                            {
                                artwork_id: insertedArtworks[0].id,
                                user_id: brandUser.user.id,
                                content: 'Absolutely stunning work! The colors are mesmerizing.'
                            }
                        ])];
                case 29:
                    _c.sent();
                    _c.label = 30;
                case 30:
                    console.log('Database seeded successfully!');
                    return [3 /*break*/, 32];
                case 31:
                    error_1 = _c.sent();
                    console.error('Error seeding database:', error_1);
                    return [3 /*break*/, 32];
                case 32: return [2 /*return*/];
            }
        });
    });
}
seedDatabase().catch(console.error);
