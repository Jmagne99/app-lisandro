import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Upload, 
  Plus, 
  FileCheck, 
  Download, 
  Scan, 
  Clock, 
  ArrowRight,
  Database,
  Search,
  X,
  User,
  Home
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  fetchTemplates, 
  fetchLegalDocuments, 
  generateDocx, 
  saveGeneratedDocument,
  DocumentTemplate,
  LegalDocument
} from '../services/documentService';
import { extractDataFromDocument, ExtractedDocumentData } from '../services/ocrService';
import { fetchActiveContacts, Contact } from '../services/contactsService';
import { fetchActiveProperties, Property } from '../services/propertiesService';

const LegalDocuments: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'templates' | 'generate'>('all');
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [docs, setDocs] = useState<LegalDocument[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Generation State
  const [selectedTemplate, setSelectedTemplate] = useState<DocumentTemplate | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [selectedContacts, setSelectedContacts] = useState<Contact[]>([]);
  const [customFields, setCustomFields] = useState<Record<string, string>>({});
  const [showGenerator, setShowGenerator] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // OCR State
  const [extractedData, setExtractedData] = useState<ExtractedDocumentData | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    const [t, d] = await Promise.all([fetchTemplates(), fetchLegalDocuments()]);
    setTemplates(t);
    setDocs(d);
    setLoading(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target?.result as string;
        const result = await extractDataFromDocument(base64, file.type);
        setExtractedData(result);
        
        // Auto-fill some fields if in generator
        setCustomFields(prev => ({
          ...prev,
          nombre_propietario: result.fullname,
          dni_propietario: result.idNumber,
          domicilio_propietario: result.address
        }));
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("OCR Error:", error);
    } finally {
      setIsScanning(false);
    }
  };

  const handleGenerate = async () => {
    if (!selectedTemplate) return;
    setIsGenerating(true);

    try {
      // Map data for docxtemplater
      const data = {
        title: selectedTemplate.name,
        date: new Date().toLocaleDateString(),
        property_title: selectedProperty?.title || '',
        property_zone: selectedProperty?.zone || '',
        property_price: selectedProperty?.price || '',
        ...customFields
      };

      // In a real app we'd fetch the template file from storage
      // For this demo, let's assume we allow uploading a local template to test
      alert("En una versión productiva, la plantilla se recupera automáticamente. Para este demo use el botón de 'Generar desde Local'");
    } catch (error) {
      console.error("Generation error:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-8 bg-brand-black min-h-screen text-white font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display uppercase tracking-[-0.04em] italic mb-1 flex items-center gap-3">
            <FileCheck className="text-brand-red w-8 h-8" />
            Legal Desk
          </h1>
          <p className="text-white/40 text-xs font-bold uppercase tracking-[0.2em]">Autogeneración y Gestión de Documentos</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => {
              setShowGenerator(true);
              setExtractedData(null);
            }}
            className="btn-primary !px-6 !py-3 flex items-center gap-2"
          >
            <Plus size={18} />
            Nuevo Documento
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5 gap-8">
        {[
          { id: 'all', label: 'Historial', icon: Clock },
          { id: 'templates', label: 'Plantillas DOCX', icon: Database },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`pb-4 text-xs font-bold uppercase tracking-widest flex items-center gap-2 transition-all relative ${
              activeTab === tab.id ? 'text-brand-red' : 'text-white/30 hover:text-white/60'
            }`}
          >
            <tab.icon size={14} />
            {tab.label}
            {activeTab === tab.id && <motion.div layoutId="tab-active" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-red" />}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Area */}
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'all' && (
            <div className="grid grid-cols-1 gap-4">
              {docs.length === 0 ? (
                <div className="bg-brand-navy/30 border border-dashed border-white/10 rounded-3xl p-12 text-center">
                  <FileText className="w-12 h-12 text-white/10 mx-auto mb-4" />
                  <p className="text-white/40 font-bold uppercase tracking-widest text-xs">No hay documentos generados aún</p>
                </div>
              ) : (
                docs.map(doc => (
                  <div key={doc.id} className="bg-brand-navy border border-white/5 p-6 rounded-3xl flex items-center justify-between group hover:border-brand-red/30 transition-all">
                    <div className="flex items-center gap-6">
                      <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-brand-red">
                        <FileText size={20} />
                      </div>
                      <div>
                        <h3 className="font-display text-sm mb-1">{doc.title}</h3>
                        <div className="flex items-center gap-3 text-[10px] text-white/40 font-bold uppercase">
                          <span>{doc.type}</span>
                          <span className="w-1 h-1 bg-white/20 rounded-full" />
                          <span>Status: {doc.status}</span>
                        </div>
                      </div>
                    </div>
                    <button className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center hover:bg-brand-red transition-colors">
                      <Download size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'templates' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-brand-navy border border-dashed border-white/10 rounded-3xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-white/5 transition-all min-h-[200px]">
                <Upload size={32} className="text-white/10 mb-4" />
                <p className="text-xs font-bold uppercase tracking-widest text-white/40">Subir Nueva Plantilla DOCX</p>
                <p className="text-[10px] text-white/20 mt-2">Usa variables como &#123;&#123;nombre&#125;&#125;</p>
              </div>
              
              {/* Fake defaults */}
              {[
                { name: 'Autorización de Venta PR', type: 'autorización' },
                { name: 'Reserva Ad Referendum', type: 'reserva' },
              ].map((t, idx) => (
                <div key={idx} className="bg-brand-navy border border-white/5 p-6 rounded-3xl group cursor-pointer hover:border-brand-red/30">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-brand-red">
                      <FileText size={18} />
                    </div>
                    <span className="text-[10px] bg-brand-red/10 text-brand-red px-2 py-0.5 rounded font-black uppercase">{t.type}</span>
                  </div>
                  <h4 className="font-display text-sm mb-2">{t.name}</h4>
                  <div className="flex gap-2">
                    <div className="text-[8px] border border-white/10 px-1.5 py-0.5 rounded text-white/40">NOMBRE</div>
                    <div className="text-[8px] border border-white/10 px-1.5 py-0.5 rounded text-white/40">DOMICILIO</div>
                    <div className="text-[8px] border border-white/10 px-1.5 py-0.5 rounded text-white/40">+4 más</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar Scan */}
        <div className="space-y-6">
          <div className="bg-brand-navy border border-white/5 rounded-3xl p-8 sticky top-8">
            <h2 className="text-sm font-display uppercase tracking-widest mb-6 flex items-center gap-2">
              <Scan className="text-brand-red" size={18} />
              Extractor OCR
            </h2>
            <p className="text-white/40 text-xs mb-6 font-medium">Sube fotos de DNI o Escrituras para autocompletar formularios legales.</p>
            
            <label className="block">
              <div className="bg-brand-black border border-white/10 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all group">
                {isScanning ? (
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 border-2 border-brand-red border-t-transparent rounded-full animate-spin mb-4" />
                    <p className="text-xs font-bold uppercase tracking-widest text-brand-red">Leyendo Documento...</p>
                  </div>
                ) : (
                  <>
                    <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Upload className="text-white/40" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest text-white/40 text-center">Seleccionar Imagen</span>
                  </>
                )}
              </div>
              <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} disabled={isScanning} />
            </label>

            {extractedData && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 space-y-4 pt-8 border-t border-white/5"
              >
                <h3 className="text-[10px] font-black uppercase text-brand-red tracking-widest">Datos Extraídos</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-[8px] text-white/20 uppercase font-black">Nombre Completo</p>
                    <p className="text-xs font-bold">{extractedData.fullname}</p>
                  </div>
                  <div>
                    <p className="text-[8px] text-white/20 uppercase font-black">N° Documento</p>
                    <p className="text-xs font-bold">{extractedData.idNumber}</p>
                  </div>
                  <div>
                    <p className="text-[8px] text-white/20 uppercase font-black">Domicilio</p>
                    <p className="text-xs font-bold">{extractedData.address}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowGenerator(true)}
                  className="w-full mt-4 bg-white/5 border border-white/10 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-red transition-all"
                >
                  Usar en nuevo doc
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Generator Modal */}
      <AnimatePresence>
        {showGenerator && (
          <div className="fixed inset-0 bg-brand-black/90 backdrop-blur-xl z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-brand-navy border border-white/10 rounded-[40px] w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-white/5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-brand-red rounded-2xl flex items-center justify-center text-white">
                    <Plus size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-display uppercase tracking-tight">Generador de Documentos</h2>
                    <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Paso 1: Mapeo de Variables</p>
                  </div>
                </div>
                <button onClick={() => setShowGenerator(false)} className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Selection Side */}
                <div className="space-y-8">
                  <div>
                    <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-3">Tipo de Documento</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Autorización', 'Reserva', 'Venta', 'Aceptación'].map(type => (
                        <button key={type} className="bg-brand-black border border-white/10 p-3 rounded-xl text-xs font-bold hover:border-brand-red transition-all text-left">
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-3">Vincular Propiedad</label>
                    <div className="bg-brand-black border border-white/10 p-4 rounded-2xl flex items-center gap-4 cursor-pointer hover:border-brand-red/50 transition-all">
                      <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-brand-red">
                        <Home size={18} />
                      </div>
                      <span className="text-xs font-bold text-white/40 italic">Seleccionar Propiedad del Inventario...</span>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-3">Vincular Contactos</label>
                    <div className="bg-brand-black border border-white/10 p-4 rounded-2xl flex items-center gap-4 cursor-pointer hover:border-brand-red/50 transition-all">
                      <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-brand-red">
                        <User size={18} />
                      </div>
                      <span className="text-xs font-bold text-white/40 italic">Seleccionar Compradores/Vendedores...</span>
                    </div>
                  </div>
                </div>

                {/* Form Side */}
                <div className="space-y-6">
                  <h3 className="text-[10px] font-black text-brand-red uppercase tracking-[0.2em] mb-4">Campos de la Plantilla</h3>
                  
                  <div className="grid grid-cols-1 gap-4">
                    {['nombre_propietario', 'dni_propietario', 'domicilio_propietario', 'valor_venta', 'honorarios'].map(field => (
                      <div key={field}>
                        <label className="block text-[9px] font-black text-white/20 uppercase mb-2 ml-2 tracking-widest">{field.replace('_', ' ')}</label>
                        <input 
                          type="text" 
                          value={customFields[field] || ''}
                          onChange={(e) => setCustomFields(p => ({ ...p, [field]: e.target.value }))}
                          className="w-full bg-brand-black border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-red transition-all"
                          placeholder="..."
                        />
                      </div>
                    ))}
                  </div>

                  <div className="pt-8 border-t border-white/5">
                     <p className="text-[10px] text-white/30 italic mb-4">Asegúrate de que los campos coincidan exactamente con las variables de tu DOCX.</p>
                     
                     <div className="flex gap-4">
                        <button 
                          onClick={handleGenerate}
                          className="flex-1 btn-primary !py-4 flex items-center justify-center gap-2 group"
                        >
                          {isGenerating ? 'Generando...' : (
                            <>
                              Generar DOCX
                              <FileText size={18} className="group-hover:translate-x-1 transition-transform" />
                            </>
                          )}
                        </button>
                        <button className="w-14 bg-white/5 rounded-2xl flex items-center justify-center hover:bg-white/10 transition-colors">
                          <Download size={20} className="text-white/40" />
                        </button>
                     </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LegalDocuments;
