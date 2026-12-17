import { describe,expect,it } from 'vitest';
import { brandKitSchema } from '../validators/brand-kit.js';
import { creativeBriefSchema } from '../validators/creative-brief.js';
import { briefHash } from '../services/creative-brief.js';
describe('creative foundations',()=>{
 it('validates brand data and rejects invalid colours and workspace injection',()=>{expect(brandKitSchema.parse({name:'Brand',primaryColors:['#12AB34']}).primaryColors).toEqual(['#12AB34']);expect(brandKitSchema.safeParse({name:'Brand',primaryColors:['red']}).success).toBe(false);expect(brandKitSchema.safeParse({name:'Brand',workspace:'other'}).success).toBe(false);});
 it('accepts an editable brief and hashes its exact normalized contents',()=>{const brief=creativeBriefSchema.parse({title:'Product brief',hook:'Show a product',brandKit:null});const same=creativeBriefSchema.parse({hook:'Show a product',title:'Product brief',brandKit:null});expect(briefHash(brief)).toBe(briefHash(same));expect(briefHash(brief)).not.toBe(briefHash(creativeBriefSchema.parse({...brief,hook:'Different'})));});
 it('rejects malformed references and extra execution fields',()=>{expect(creativeBriefSchema.safeParse({title:'Test',brandKit:{family:'invalid',version:1}}).success).toBe(false);expect(creativeBriefSchema.safeParse({title:'Test',publish:true}).success).toBe(false);});
});
