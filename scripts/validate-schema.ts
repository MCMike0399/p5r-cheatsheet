/** Reject a data file that breaks its JSON Schema, or a JSON file with no schema. */
import { schemaDirectoryErrors } from "../guide/src/schema";

const errors = schemaDirectoryErrors();
if (errors.length > 0) {
   for (const error of errors) console.error(error);
   process.exit(1);
}
console.log("schemas ok");
