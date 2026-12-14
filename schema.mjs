// Only schema constructs used in tools.mjs are accepted. Tool declarations and
// runtime validation share the same definitions for MCP and OpenAPI.
export const object = (properties, required = []) => ({
  type:'object', properties, required, additionalProperties:false
});
export const list = (items, maxItems, minItems=1) => ({type:'array',items,minItems,maxItems});
export const choice = (values,description) => ({type:'string',enum:values,description});
export const number = (description, minimum=0.001, maximum=1000000) =>
  ({type:'number', minimum, maximum, description});
export const count = (description, maximum=10000) => ({type:'integer', minimum:1, maximum, description});
export const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value);

export class InputError extends Error {}
export function check(valid,message) {
  if (!valid) throw new InputError(message);
}

export function validate(schema, value, path='arguments') {
  switch (schema.type) {
    case 'object':
      check(plain(value),path+' must be an object.');
      check(Object.keys(value).every(key=>Object.hasOwn(schema.properties,key)),
        path+' contains an unsupported field. Use only the listed fields.');
      for(const name of schema.required) {
        check(Object.hasOwn(value,name),path+'.'+name+' is required.');
      }
      for (const [name,child] of Object.entries(schema.properties)) {
        if (Object.hasOwn(value,name)) validate(child,value[name],path+'.'+name);
      }
      break;
    case 'array':
      check(Array.isArray(value) && value.length>=schema.minItems && value.length<=schema.maxItems,
        path+' must contain '+schema.minItems+' to '+schema.maxItems+' items.');
      value.forEach((v,i)=>validate(schema.items,v,path+'['+i+']'));
      break;
    case 'string':
      check(typeof value === 'string',path+' must be a string.');
      if (schema.minLength) check(value.trim().length>=schema.minLength,path+' cannot be empty.');
      if (schema.maxLength) check([...value].length<=schema.maxLength,path+' is too long.');
      if (schema.enum) check(schema.enum.includes(value),path+' must be one of '+schema.enum.join(', ')+'.');
      if (schema.pattern) check(new RegExp(schema.pattern).test(value),path+' must match '+schema.pattern+'.');
      break;
    case 'boolean':
      check(typeof value === 'boolean',path+' must be true or false.');
      break;
    case 'integer':
    case 'number':
      check((schema.type==='integer' ? Number.isSafeInteger(value) : Number.isFinite(value)) &&
        value>=schema.minimum && value<=schema.maximum,
        path+' must be a '+schema.type+' between '+schema.minimum+' and '+schema.maximum+'.');
      break;
    default: throw new Error('Unsupported schema');
  }
}
