// src/app/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Pattern, PatternStep } from '@/types';
import { loadPatterns, addPattern, updatePattern, deletePattern } from '@/lib/storage';

export default function Home() {
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [view, setView] = useState<'list' | 'add' | 'edit' | 'detail'>('list');
  const [selectedPattern, setSelectedPattern] = useState<Pattern | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    difficulty: 'beginner' as Pattern['difficulty'],
    materials: [''],
    hookSize: '',
    steps: [{ id: crypto.randomUUID(), stepNumber: 1, instruction: '' }] as PatternStep[],
    images: [] as string[],
    notes: '',
    status: 'not-started' as Pattern['status']
  });

  useEffect(() => {
    setPatterns(loadPatterns());
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, reader.result as string]
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newPattern: Pattern = {
      id: selectedPattern?.id || crypto.randomUUID(),
      ...formData,
      createdAt: selectedPattern?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (selectedPattern) {
      const updated = updatePattern(newPattern.id, newPattern);
      setPatterns(updated);
    } else {
      const updated = addPattern(newPattern);
      setPatterns(updated);
    }

    resetForm();
    setView('list');
  };

  const resetForm = () => {
    setFormData({
      name: '',
      difficulty: 'beginner',
      materials: [''],
      hookSize: '',
      steps: [{ id: crypto.randomUUID(), stepNumber: 1, instruction: '' }],
      images: [],
      notes: '',
      status: 'not-started'
    });
    setSelectedPattern(null);
  };

  const handleEdit = (pattern: Pattern) => {
    setSelectedPattern(pattern);
    setFormData({
      name: pattern.name,
      difficulty: pattern.difficulty,
      materials: pattern.materials,
      hookSize: pattern.hookSize,
      steps: pattern.steps,
      images: pattern.images,
      notes: pattern.notes,
      status: pattern.status
    });
    setView('edit');
  };

  const handleDelete = (id: string) => {
    if (confirm('¿Eliminar este patrón?')) {
      const updated = deletePattern(id);
      setPatterns(updated);
    }
  };

  const addStep = () => {
    setFormData(prev => ({
      ...prev,
      steps: [...prev.steps, {
        id: crypto.randomUUID(),
        stepNumber: prev.steps.length + 1,
        instruction: ''
      }]
    }));
  };

  const updateStep = (id: string, instruction: string) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.map(s => s.id === id ? { ...s, instruction } : s)
    }));
  };

  const removeStep = (id: string) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.filter(s => s.id !== id).map((s, i) => ({
        ...s,
        stepNumber: i + 1
      }))
    }));
  };

  const addMaterial = () => {
    setFormData(prev => ({ ...prev, materials: [...prev.materials, ''] }));
  };

  const updateMaterial = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      materials: prev.materials.map((m, i) => i === index ? value : m)
    }));
  };

  const removeMaterial = (index: number) => {
    setFormData(prev => ({
      ...prev,
      materials: prev.materials.filter((_, i) => i !== index)
    }));
  };

  const filteredPatterns = patterns.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // LIST VIEW
  if (view === 'list') {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">🧶 Patrones de Amigurumi</h1>
            <p className="text-gray-600">Administra tus patrones de crochet</p>
          </div>

          <div className="bg-white rounded-lg shadow p-4 mb-4">
            <input
              type="text"
              placeholder="Buscar patrones..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            />
          </div>

          <button
            onClick={() => setView('add')}
            className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold mb-6 hover:bg-blue-600 transition"
          >
            + Agregar Nuevo Patrón
          </button>

          {filteredPatterns.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
              {searchTerm ? 'No se encontraron patrones' : 'Aún no hay patrones. ¡Agrega el primero!'}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPatterns.map(pattern => (
                <div key={pattern.id} className="bg-white rounded-lg shadow p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800">{pattern.name}</h3>
                      <div className="flex gap-2 mt-2">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                          {pattern.difficulty === 'beginner' ? 'Principiante' : pattern.difficulty === 'intermediate' ? 'Intermedio' : 'Avanzado'}
                        </span>
                        <span className={`px-2 py-1 text-xs rounded ${
                          pattern.status === 'completed' ? 'bg-green-100 text-green-800' :
                          pattern.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {pattern.status === 'completed' ? 'Completado' : pattern.status === 'in-progress' ? 'En progreso' : 'No iniciado'}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedPattern(pattern);
                          setView('detail');
                        }}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 text-sm"
                      >
                        Ver
                      </button>
                      <button
                        onClick={() => handleEdit(pattern)}
                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-sm"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(pattern.id)}
                        className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 text-sm"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    {pattern.steps.length} pasos • Gancho: {pattern.hookSize}
                  </p>
                  {pattern.images.length > 0 && (
                    <img
                      src={pattern.images[0]}
                      alt={pattern.name}
                      className="mt-2 w-20 h-20 object-cover rounded"
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // DETAIL VIEW
  if (view === 'detail' && selectedPattern) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => {
              setView('list');
              setSelectedPattern(null);
            }}
            className="mb-4 px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
          >
            ← Volver
          </button>

          <div className="bg-white rounded-lg shadow p-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-4">{selectedPattern.name}</h1>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-gray-600">Dificultad</p>
                <p className="font-semibold capitalize">
                  {selectedPattern.difficulty === 'beginner' ? 'Principiante' : selectedPattern.difficulty === 'intermediate' ? 'Intermedio' : 'Avanzado'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Tamaño de Gancho</p>
                <p className="font-semibold">{selectedPattern.hookSize}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Estado</p>
                <p className="font-semibold capitalize">
                  {selectedPattern.status === 'completed' ? 'Completado' : selectedPattern.status === 'in-progress' ? 'En progreso' : 'No iniciado'}
                </p>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold text-gray-800 mb-2">Materiales</h3>
              <ul className="list-disc list-inside space-y-1">
                {selectedPattern.materials.map((m, i) => (
                  <li key={i} className="text-gray-700">{m}</li>
                ))}
              </ul>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold text-gray-800 mb-2">Instrucciones</h3>
              <ol className="space-y-3">
                {selectedPattern.steps.map(step => (
                  <li key={step.id} className="flex gap-3">
                    <span className="font-semibold text-blue-600 min-w-[30px]">
                      {step.stepNumber}.
                    </span>
                    <span className="text-gray-700">{step.instruction}</span>
                  </li>
                ))}
              </ol>
            </div>

            {selectedPattern.images.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold text-gray-800 mb-2">Imágenes</h3>
                <div className="grid grid-cols-2 gap-2">
                  {selectedPattern.images.map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      alt={`${selectedPattern.name} ${i + 1}`}
                      className="w-full h-40 object-cover rounded"
                    />
                  ))}
                </div>
              </div>
            )}

            {selectedPattern.notes && (
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Notas</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{selectedPattern.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ADD/EDIT FORM
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => {
            resetForm();
            setView('list');
          }}
          className="mb-4 px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
        >
          ← Cancelar
        </button>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            {view === 'edit' ? 'Editar Patrón' : 'Agregar Nuevo Patrón'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre del Patrón *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dificultad *
                </label>
                <select
                  value={formData.difficulty}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    difficulty: e.target.value as Pattern['difficulty']
                  }))}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                >
                  <option value="beginner">Principiante</option>
                  <option value="intermediate">Intermedio</option>
                  <option value="advanced">Avanzado</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tamaño de Gancho *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ej., 3.5mm"
                  value={formData.hookSize}
                  onChange={(e) => setFormData(prev => ({ ...prev, hookSize: e.target.value }))}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estado
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  status: e.target.value as Pattern['status']
                }))}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              >
                <option value="not-started">No iniciado</option>
                <option value="in-progress">En progreso</option>
                <option value="completed">Completado</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Materiales
              </label>
              {formData.materials.map((material, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={material}
                    onChange={(e) => updateMaterial(index, e.target.value)}
                    placeholder="ej., Estambre rosa 100g"
                    className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                  />
                  {formData.materials.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMaterial(index)}
                      className="px-3 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200"
                    >
                      Eliminar
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addMaterial}
                className="px-4 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-sm"
              >
                + Agregar Material
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Instrucciones *
              </label>
              {formData.steps.map((step) => (
                <div key={step.id} className="flex gap-2 mb-3">
                  <span className="font-semibold text-blue-600 pt-2 min-w-[30px]">
                    {step.stepNumber}.
                  </span>
                  <textarea
                    value={step.instruction}
                    onChange={(e) => updateStep(step.id, e.target.value)}
                    placeholder="Escribe la instrucción..."
                    rows={2}
                    className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                  />
                  {formData.steps.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeStep(step.id)}
                      className="px-3 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 self-start"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addStep}
                className="px-4 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-sm"
              >
                + Agregar Paso
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Imágenes
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              />
              {formData.images.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {formData.images.map((img, i) => (
                    <div key={i} className="relative">
                      <img
                        src={img}
                        alt={`Upload ${i + 1}`}
                        className="w-full h-24 object-cover rounded"
                      />
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({
                          ...prev,
                          images: prev.images.filter((_, idx) => idx !== i)
                        }))}
                        className="absolute top-1 right-1 bg-red-500 text-white w-6 h-6 rounded-full hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notas
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                rows={4}
                placeholder="Notas adicionales..."
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition"
            >
              {view === 'edit' ? 'Actualizar Patrón' : 'Guardar Patrón'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}