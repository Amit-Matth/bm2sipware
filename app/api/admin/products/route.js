import {NextResponse} from 'next/server';
import { ObjectId } from 'mongodb';
import {isAdmin} from '@/lib/admin';
import {col,list,now} from '@/lib/db';
import {uploadImage} from '@/lib/upload';

const deny=()=>NextResponse.json({error:'Unauthorized'},{status:401});

const PRODUCT_SPECS_MAP = {
  'White Ceramic Mug': { 'Capacity': '11 Oz', 'Finish': 'Glossy Finish', 'Print': 'Fade Proof Print', 'Material': 'Ceramic Mug', 'Features': 'Glossy Finish, Fade Proof Print, Ceramic Mug, Fully White, OEKO-TEX Certified, Premium Quality' },
  'Black Ceramic Mug': { 'Capacity': '11 Oz', 'Finish': 'Glossy Finish', 'Print': 'Fade Proof Print', 'Material': 'Ceramic Mug', 'Features': 'Glossy Finish, Fade Proof Print, Ceramic Mug, Fully Black, OEKO-TEX Certified, Premium Quality' },
  'White Enamel Mug': { 'Capacity': '11 Oz', 'Finish': 'Silver Rim', 'Print': 'Fade Proof Print', 'Material': 'Stainless Steel (Enamel Coated)', 'Features': 'Silver Rim, Enamel Coated, Stainless Steel, Dishwasher Safe, OEKO-TEX Certified, Fade Proof Print' },
  'Aluminium Sipper Bottle': { 'Capacity': '750 ml (21 Oz)', 'Finish': 'Glossy Finish', 'Print': 'Fade Proof Print', 'Material': 'Aluminum Bottle', 'Features': 'Glossy Finish, Fade Proof Print, Aluminum Bottle, Clip Cap, OEKO-TEX Certified, Eco-Friendly' },
  'Steel Bottle': { 'Capacity': '750 ml (21 Oz)', 'Finish': 'Engraved', 'Print': 'Engraved', 'Material': 'Stainless Steel', 'Features': 'Stainless Steel, Engraved, Leak Proof, BPA Free, Eco Friendly, 304 Grade Steel' },
  'Stainless Steel Bottle': { 'Capacity': '750 ml (21 Oz)', 'Finish': 'Engraved', 'Print': 'Engraved', 'Material': 'Stainless Steel', 'Features': 'Stainless Steel, Engraved, Leak Proof, BPA Free, Eco Friendly, 304 Grade Steel' }
};

const PRODUCT_DESCRIPTIONS_MAP = {
  'White Ceramic Mug': 'A timeless staple for every home kitchen and office desk, this classic white ceramic mug combines everyday comfort with a smooth glossy finish. Printed with OEKO-TEX certified original EPSON sublimation inks, it delivers sharp, long-lasting artwork with a fade-proof guarantee.',
  'Black Ceramic Mug': 'Sleek, bold, and made for lovers of minimalist aesthetics, this premium black ceramic mug features a rich, fully black glossy finish. Printed using OEKO-TEX certified original EPSON sublimation inks, your custom design pops with vibrant clarity and comes backed by a fade-proof guarantee.',
  'White Enamel Mug': 'Built for durability and everyday adventure, our White Enamel Mug features a tough, chip- and scratch-resistant enamel coating over sturdy stainless steel. Lightweight, shatterproof, and dishwasher-safe, it is the ideal companion for camping, hiking, traveling, or your daily morning brew—finished with a fade-proof print that lasts.',
  'Steel Bottle': 'Crafted from premium 304 food-grade stainless steel, this sleek water bottle is built for everyday hydration on the go. Precision-engraved for a permanent, wear-resistant finish, it is completely leak-proof, BPA-free, and eco-friendly—making it a reliable, sustainable choice for work, travel, or gifting.',
  'Stainless Steel Bottle': 'Crafted from premium 304 food-grade stainless steel, this sleek water bottle is built for everyday hydration on the go. Precision-engraved for a permanent, wear-resistant finish, it is completely leak-proof, BPA-free, and eco-friendly—making it a reliable, sustainable choice for work, travel, or gifting.',
  'Aluminium Sipper Bottle': 'Ditch single-use plastics in style with our lightweight, eco-friendly Aluminium Sipper Bottle. Featuring a convenient carabiner clip cap and a vibrant glossy finish, each bottle is printed with original EPSON sublimation inks for a crisp, fade-proof design that stands out everywhere you go.'
};

export async function GET(){
  if(!isAdmin())return deny();
  return NextResponse.json(await list('products'));
}

export async function POST(req){
  if(!isAdmin())return deny();
  const f=await req.formData();

  try {
    const id = f.get('id');
    const productType = String(f.get('product_type') || 'White Ceramic Mug');
    const title = String(f.get('title') || f.get('name') || '');
    const slug = title ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : 'product-' + Date.now();
    const productFolder = `/products/${slug}`;

    let coverUrl = f.get('cover_image_url') || '';
    const coverFile = f.get('cover_image_file');
    if (coverFile && typeof coverFile === 'object' && coverFile.size > 0) {
      coverUrl = await uploadImage(coverFile, productFolder);
    }

    let designUrl = f.get('design_url') || '';
    const designFile = f.get('design_file');
    if (designFile && typeof designFile === 'object' && designFile.size > 0) {
      designUrl = await uploadImage(designFile, productFolder);
    }

    let dimensionsUrl = f.get('dimensions_url') || '';
    const dimensionsFile = f.get('dimensions_file');
    if (dimensionsFile && typeof dimensionsFile === 'object' && dimensionsFile.size > 0) {
      dimensionsUrl = await uploadImage(dimensionsFile, productFolder);
    }

    const imgs = [];
    for(const file of f.getAll('files')){
      if(file && typeof file === 'object' && file.size > 0) {
        imgs.push(await uploadImage(file, productFolder));
      }
    }

    const otherPicsText = String(f.get('other_pics_text') || f.get('images_text') || '');
    const other_pics = [];
    if (otherPicsText) {
      for (const s of otherPicsText.split(',').map(x => x.trim()).filter(Boolean)) {
        if (!other_pics.includes(s)) other_pics.push(s);
      }
    }
    for (const img of imgs) {
      if (!other_pics.includes(img)) other_pics.push(img);
    }

    const gc = await (await col('globalConfigs')).findOne({}, { projection: { _id: 0, gen_discount: 1, sale_discount: 1 } });
    const discount_price = (Number(gc?.gen_discount) || 30) + (Number(gc?.sale_discount) || 70);
    const raw_printed = Number(f.get('printed_price')) || 0;
    const explicit_original = Number(f.get('original_price')) || 0;
    const custom_order_id = String(f.get('custom_order_id') || '').trim() || null;

    let printed_price = raw_printed;
    let original_price = explicit_original;

    if (custom_order_id && !original_price && raw_printed) {
      original_price = raw_printed;
      printed_price = original_price + discount_price;
    } else if (!original_price && printed_price) {
      original_price = Math.max(0, printed_price - discount_price);
    } else if (original_price && !printed_price) {
      printed_price = original_price + discount_price;
    }
    const defaultSku = {
      'White Ceramic Mug': 'UMCM-Wh-11oz',
      'Black Ceramic Mug': 'BMCM-Bk-11oz',
      'White Enamel Mug': 'WEM-Wh-11oz',
      'Aluminium Sipper Bottle': 'ALSB-750',
      'Stainless Steel Bottle': 'STSB-750',
      'Steel Bottle': 'STSB-750'
    }[productType] || 'UMCM-Wh-11oz';

    const show_in_shop = f.get('show_in_shop') === null ? true : String(f.get('show_in_shop')) !== 'false';
    const assigned_user_email = String(f.get('assigned_user_email') || '').toLowerCase().trim() || null;

    const row = {
      title,
      slug,
      description: PRODUCT_DESCRIPTIONS_MAP[productType] || PRODUCT_DESCRIPTIONS_MAP['White Ceramic Mug'],
      niche: String(f.get('niche') || 'Roots'),
      product_type: productType,
      printed_price,
      original_price,
      discount_price,
      qikink_sku: String(f.get('qikink_sku') || defaultSku),
      cover_img: coverUrl,
      design_img: designUrl || coverUrl,
      dimensions_img: dimensionsUrl,
      other_pics,
      specs: PRODUCT_SPECS_MAP[productType] || PRODUCT_SPECS_MAP['White Ceramic Mug'],
      show_in_shop,
      assigned_user_email,
      custom_order_id
    };

    const c = await col('products');
    let productIdStr = id;
    if (id) {
      await c.updateOne({ _id: new ObjectId(id) }, { $set: row });
    } else {
      const res = await c.insertOne({
        ratings: 0,
        reviews: [],
        created_at: now(),
        ...row
      });
      productIdStr = res.insertedId.toString();
    }
    return NextResponse.json({ success: true, _id: productIdStr, ...row });
  }catch(e){
    return NextResponse.json({error:e.message},{status:400});
  }
}

export async function DELETE(req){
  if(!isAdmin())return deny();
  const{id}=await req.json();
  await(await col('products')).deleteOne({_id: new ObjectId(id)});
  return NextResponse.json({ok:true});
}
