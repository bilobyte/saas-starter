# @starter/types

## Folder Structure

```sh
src/
├── <module>/
│   ├── entities.ts
│   ├── enums.ts
│   └── index.ts
```

We are migrating to this structure:

```sh
src/  
    http/
        <module-name>/
        admin/
          entities.ts
          payloads.ts
          responses.ts
          queries.ts
          index.ts
        public/
          entities.ts
          payloads.ts
          responses.ts
          queries.ts
          index.ts
        common.ts // Base types
    database/
        <module-name>/
          views.ts
          enums.ts
          entities.ts
    common.ts // Base types          
    dtos/
        <module-name>/
            index.ts
```

helpers
```sh
touch {entities.ts,payloads.ts,responses.ts,queries.ts,index.ts}
```