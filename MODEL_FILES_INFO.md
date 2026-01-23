# 3D Model Files Storage and Retrieval

## Model File Storage Location

The 3D shape model files are stored **locally in the frontend application** at:

```
sbib-app/src/assets/
├── ceres/
│   ├── ceres.obj          # 3D model geometry
│   ├── ceres.mtl          # Material definition
│   └── ceres.shaded-relief.jpg  # Texture map
├── eros/
│   ├── eros.obj           # 3D model geometry
│   ├── eros.mtl           # Material definition
│   └── 433_eros_grayscale_texture_map__14k__by_askaniy_ddnnebi-fullview.png  # Texture
└── 67P.obj                # 67P model (no materials)
```

## How Models are Retrieved

### 1. Database Storage
The model paths are stored in the `targets` table in the MySQL database:

```sql
INSERT INTO `targets` VALUES 
  ('/assets/ceres/ceres.obj', '/assets/ceres/ceres.mtl', '...', 'Ceres', 1, ...),
  ('/assets/67P.obj', '', '...', '67P/Churyumov-Gerasimenko', 1, ...),
  ('/assets/eros/eros.obj', '/assets/eros/eros.mtl', '...', 'Eros', 1, ...);
```

The database stores:
- `model_path`: Path to the OBJ file (e.g., `/assets/ceres/ceres.obj`)
- `material_path`: Path to the MTL file (e.g., `/assets/ceres/ceres.mtl`) - optional

### 2. API Retrieval
The frontend retrieves target information via the API:

**Endpoint:** `GET /api/targets/single/:id`

**Service:** `SbibTargetService` (`sbib-app/src/services/sbib-target.service.ts`)

```typescript
// Sets target ID based on name (ceres=1, 67p=2, eros=3)
this.targetName = 'ceres';  // Sets id = '1'
this.getTarget();  // Fetches from API
```

**Response:**
```json
[{
  "id": 1,
  "name": "Ceres",
  "modelPath": "/assets/ceres/ceres.obj",
  "materialPath": "/assets/ceres/ceres.mtl",
  "imagePath": "https://sbib.psi.edu/data/PDS-Ceres",
  ...
}]
```

### 3. Model Loading
The `EngineComponent` loads models using Three.js loaders:

**Location:** `sbib-app/src/app/engine/engine.component.ts`

**With Materials (if materialPath exists):**
```typescript
private loadMaterials(): void {
  const MTLFILE = this.sbibTarget.materialPath;  // e.g., "/assets/ceres/ceres.mtl"
  const mtlloader = new MTLLoader();
  
  mtlloader.load(MTLFILE, function(materials) {
    const OBJFILE = that.sbibTarget.modelPath;  // e.g., "/assets/ceres/ceres.obj"
    const objloader = new OBJLoader();
    
    materials.preload();
    objloader.setMaterials(materials).load(OBJFILE, function(obj) {
      that.objLoaderCallback(obj);
    });
  });
}
```

**Without Materials (if no materialPath):**
```typescript
private loadObject(): void {
  const objloader = new OBJLoader();
  objloader.load(this.sbibTarget.modelPath, function(obj) {
    that.objLoaderCallback(obj);
  });
}
```

### 4. Asset Serving
Angular serves assets from `src/assets/` directory:

**Configuration:** `angular.json`
```json
"assets": [
  "src/assets",
  "src/favicon.ico"
]
```

When the app is built, files in `src/assets/` are copied to `dist/assets/` and served at the root path `/assets/`.

## Path Resolution

The paths stored in the database are **relative paths** that resolve to:
- Development: `http://localhost:4200/assets/ceres/ceres.obj`
- Production: `https://sbib3d.psi.edu/assets/ceres/ceres.obj`

The paths work because:
1. Angular copies `src/assets/` → `dist/assets/` during build
2. The paths in the database (`/assets/...`) match the served paths
3. Three.js loaders can load from these HTTP URLs

## For the New React Frontend (sbib3d)

### Option 1: Copy Assets to React App
Copy the model files to `sbib3d/public/assets/` (or `sbib3d/src/assets/` if using imports):

```
sbib3d/
└── public/
    └── assets/
        ├── ceres/
        ├── eros/
        └── 67P.obj
```

Then the database paths (`/assets/...`) will work the same way.

### Option 2: Serve from Backend
Modify the backend to serve model files, or store them in a CDN and update the database paths.

### Option 3: Use Import Statements
Import models directly in React components (requires build-time bundling):

```typescript
import ceresModel from '../assets/ceres/ceres.obj';
import ceresMaterial from '../assets/ceres/ceres.mtl';
```

**Recommendation:** Use Option 1 (copy to `public/assets/`) for consistency with the existing system and to keep the same database paths.
