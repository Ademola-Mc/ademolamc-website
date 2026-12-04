import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion, AnimatePresence } from 'framer-motion';
import supabase from '@/lib/supabaseClient';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Github, Youtube, ExternalLink, ShieldCheck, Code, Brush, Video, Package } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

const ProjectsPage = () => {
    const { toast } = useToast();
    const [cyberProjects, setCyberProjects] = useState([]);
    const [webProjects, setWebProjects] = useState([]);
    const [graphicProjects, setGraphicProjects] = useState([]);
    const [youtubeProjects, setYoutubeProjects] = useState([]);
    const [appProjects, setAppProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedProject, setSelectedProject] = useState(null);
    const [graphicFilter, setGraphicFilter] = useState('all');

    useEffect(() => {
        const fetchProjects = async () => {
            setLoading(true);
            try {
                const [cyber, web, graphic, youtube, apps] = await Promise.all([
                    supabase.from('cybersecurity_projects').select('*').throwOnError().then(({ data }) => data),
                    supabase.from('website_design_projects').select('*').throwOnError().then(({ data }) => data),
                    supabase.from('graphic_design_projects').select('*').throwOnError().then(({ data }) => data),
                    supabase.from('youtube_projects').select('*').throwOnError().then(({ data }) => data),
                    supabase.from('app_projects').select('*').throwOnError().then(({ data }) => data),
                ]);

                setCyberProjects(cyber);
                setWebProjects(web);
                setGraphicProjects(graphic);
                setYoutubeProjects(youtube);
                setAppProjects(apps);

            } catch (error) {
                if (error?.isAbort) return;
                toast({
                    variant: "destructive",
                    title: "Error fetching projects",
                    description: error.message,
                });
            } finally {
                setLoading(false);
            }
        };

        fetchProjects();
    }, [toast]);

    const filteredGraphicProjects = graphicFilter === 'all'
        ? graphicProjects
        : graphicProjects.filter(p => p.category === graphicFilter);

    const graphicCategories = ['all', ...new Set(graphicProjects.map(p => p.category).filter(Boolean))];
    
    const tabs = [
        { value: 'cybersecurity', label: 'Cybersecurity', icon: ShieldCheck, data: cyberProjects, component: CyberSecuritySection },
        { value: 'web-design', label: 'Web Design', icon: Code, data: webProjects, component: WebDesignSection },
        { value: 'graphic-design', label: 'Graphic Design', icon: Brush, data: graphicProjects, component: GraphicDesignSection },
        { value: 'youtube', label: 'YouTube', icon: Video, data: youtubeProjects, component: YouTubeSection },
        { value: 'free-apps', label: 'Free Apps', icon: Package, data: appProjects, component: FreeApplicationsSection },
    ];
    
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-black">
                <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-cyan-400"></div>
            </div>
        );
    }
    
    return (
        <>
            <Helmet>
                <title>Projects - Ademola McOyett</title>
                <meta name="description" content="Explore a collection of projects by Ademola McOyett, spanning cybersecurity, web design, graphic design, and YouTube content." />
                <meta property="og:title" content="Projects - Ademola McOyett" />
                <meta property="og:description" content="A dynamic portfolio showcasing expertise in technology and creative fields." />
            </Helmet>

            <div className="min-h-screen bg-black text-white pt-24">
                <header className="text-center py-16 px-6 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-black via-gray-900/50 to-black z-0"></div>
                     <motion.div 
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="relative z-10"
                    >
                        <h1 className="text-5xl md:text-7xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">My Portfolio</h1>
                        <p className="text-xl text-gray-300 max-w-3xl mx-auto">A showcase of my journey through technology, security, and creative design.</p>
                         <div className="flex justify-center gap-4 mt-8">
                            <a href="#" onClick={() => toast({ title: "Feature not implemented" })} className="text-gray-400 hover:text-cyan-400 transition-colors duration-300"><Github className="h-7 w-7"/></a>
                            <a href="#" onClick={() => toast({ title: "Feature not implemented" })} className="text-gray-400 hover:text-cyan-400 transition-colors duration-300"><Youtube className="h-7 w-7"/></a>
                        </div>
                    </motion.div>
                </header>

                <main className="container mx-auto px-6 pb-20">
                    <Tabs defaultValue="cybersecurity" className="w-full">
                        <div className="w-full">
                            <TabsList className="grid grid-cols-5 bg-gray-900/50 border border-cyan-500/20 mb-8 w-full">
                                 {tabs.map(({ value, label, icon: Icon }) => (
                                    <TabsTrigger key={value} value={value} className="flex-col sm:flex-row text-gray-400 data-[state=active]:bg-cyan-500/10 data-[state=active]:text-cyan-300 data-[state=active]:shadow-cyan-500/20 data-[state=active]:shadow-inner gap-1 sm:gap-0 px-1 sm:px-3 py-2 sm:py-3 text-xs sm:text-sm leading-tight">
                                      <Icon className="h-4 w-4 sm:h-5 sm:w-5 sm:mr-2" /> <span className="truncate">{label}</span>
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                        </div>
                        
                        {tabs.map(({ value, component: Component, data }) => (
                            <TabsContent key={value} value={value}>
                                <Component 
                                    projects={data} 
                                    onSelect={setSelectedProject}
                                    graphicCategories={graphicCategories}
                                    graphicFilter={graphicFilter}
                                    setGraphicFilter={setGraphicFilter}
                                    filteredGraphicProjects={filteredGraphicProjects}
                                />
                            </TabsContent>
                        ))}
                    </Tabs>
                </main>
            </div>
            
            <AnimatePresence>
                {selectedProject && (
                    <Dialog open={!!selectedProject} onOpenChange={(isOpen) => !isOpen && setSelectedProject(null)}>
                        <DialogContent className="max-w-3xl bg-gray-900 border-cyan-500/50 text-white p-0">
                            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                                {selectedProject.image_url && <img src={selectedProject.image_url} alt={selectedProject.title} className="w-full h-64 object-contain rounded-t-lg" />}
                                <DialogHeader className="p-6">
                                    <DialogTitle className="text-3xl mb-4 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">{selectedProject.title}</DialogTitle>
                                    <DialogDescription className="text-gray-300 text-base">{selectedProject.description || "No description available."}</DialogDescription>
                                </DialogHeader>
                                <div className="p-6 pt-0 flex flex-wrap gap-3">
                                    {selectedProject.github_url && <Button asChild className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 transition-all duration-300"><a href={selectedProject.github_url} target="_blank" rel="noopener noreferrer"><Github className="mr-2 h-4 w-4"/>GitHub</a></Button>}
                                    {selectedProject.live_demo_url && <Button asChild className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 transition-all duration-300"><a href={selectedProject.live_demo_url} target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-2 h-4 w-4"/>Live Demo</a></Button>}
                                    {selectedProject.certificate_url && <Button asChild className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 transition-all duration-300"><a href={selectedProject.certificate_url} target="_blank" rel="noopener noreferrer"><ShieldCheck className="mr-2 h-4 w-4"/>View Certificate</a></Button>}
                                </div>
                            </motion.div>
                        </DialogContent>
                    </Dialog>
                )}
            </AnimatePresence>
        </>
    );
};

const SectionWrapper = ({ children }) => (
    <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
    >
        {children}
    </motion.div>
);

const ProjectCard = ({ project, onSelect, children }) => (
    <motion.div
        layout
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        transition={{ duration: 0.3 }}
        className="bg-gray-900/50 rounded-lg overflow-hidden border border-white/10 group cursor-pointer"
        onClick={() => onSelect(project)}
    >
        {children}
    </motion.div>
);

const CyberSecuritySection = ({ projects, onSelect }) => (
    <SectionWrapper>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map(p => (
                <ProjectCard key={p.id} project={p} onSelect={onSelect}>
                    <div className="h-48 overflow-hidden flex items-center justify-center">
                        <img src={p.image_url} alt={p.title} className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300" />
                    </div>
                    <div className="p-6">
                        <h3 className="text-xl font-bold text-white mb-2">{p.title}</h3>
                        <p className="text-gray-400 text-sm line-clamp-2">{p.description}</p>
                    </div>
                </ProjectCard>
            ))}
        </div>
    </SectionWrapper>
);

const WebDesignSection = ({ projects, onSelect }) => (
    <SectionWrapper>
        <div className="grid md:grid-cols-2 gap-8">
            {projects.map(p => (
                <ProjectCard key={p.id} project={p} onSelect={onSelect}>
                    <div className="h-64 overflow-hidden">
                        <img src={p.image_url} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                    <div className="p-6">
                        <h3 className="text-2xl font-bold text-white mb-2">{p.title}</h3>
                        <p className="text-gray-400 mb-4">{p.description}</p>
                        <div className="flex flex-wrap gap-3" onClick={(e) => e.stopPropagation()}>
                           {p.github_url && p.github_url !== '#' && <Button asChild className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 transition-all duration-300"><a href={p.github_url} target="_blank" rel="noopener noreferrer"><Github className="mr-2 h-4 w-4"/>GitHub</a></Button>}
                           {p.live_demo_url && p.live_demo_url !=='#' && <Button asChild className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 transition-all duration-300"><a href={p.live_demo_url} target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-2 h-4 w-4"/>Live Site</a></Button>}
                        </div>
                    </div>
                </ProjectCard>
            ))}
        </div>
    </SectionWrapper>
);

const FreeApplicationsSection = ({ projects, onSelect }) => (
    <SectionWrapper>
        <div className="grid md:grid-cols-2 gap-8">
            {projects.map(p => (
                <ProjectCard key={p.id} project={p} onSelect={onSelect}>
                    <div className="h-64 overflow-hidden">
                        <img src={p.image_url} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                    <div className="p-6">
                        <h3 className="text-2xl font-bold text-white mb-2">{p.title}</h3>
                        <p className="text-gray-400 mb-4">{p.description}</p>
                        <div className="flex flex-wrap gap-3" onClick={(e) => e.stopPropagation()}>
                           {p.github_url && p.github_url !== '#' && <Button asChild className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 transition-all duration-300"><a href={p.github_url} target="_blank" rel="noopener noreferrer"><Github className="mr-2 h-4 w-4"/>GitHub</a></Button>}
                           {p.live_demo_url && p.live_demo_url !=='#' && <Button asChild className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 transition-all duration-300"><a href={p.live_demo_url} target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-2 h-4 w-4"/>Live Site</a></Button>}
                        </div>
                    </div>
                </ProjectCard>
            ))}
        </div>
    </SectionWrapper>
);


const GraphicDesignSection = ({ onSelect, graphicCategories, graphicFilter, setGraphicFilter, filteredGraphicProjects }) => (
    <SectionWrapper>
        <div className="flex justify-center gap-2 mb-8 flex-wrap">
            {graphicCategories.map(cat => (
                <Button 
                    key={cat} 
                    variant={graphicFilter === cat ? 'default' : 'outline'}
                    onClick={() => setGraphicFilter(cat)}
                    className={`capitalize transition-all duration-300 ${
                        graphicFilter === cat 
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white border-transparent' 
                        : 'text-gray-300 border-gray-600 hover:bg-gray-800 hover:border-cyan-500 hover:text-cyan-400'
                    }`}
                >
                    {cat}
                </Button>
            ))}
        </div>
        <motion.div layout className="masonry-grid">
            <AnimatePresence>
                {filteredGraphicProjects.map(p => (
                     <motion.div 
                        key={p.id} 
                        layout 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="mb-4 break-inside-avoid" 
                        onClick={() => onSelect(p)}
                    >
                        <div className="rounded-lg overflow-hidden group cursor-pointer relative">
                          <img src={p.image_url} alt={p.title} className="w-full h-auto object-cover" />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                            <p className="text-white text-lg font-bold">{p.title}</p>
                          </div>
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>
        </motion.div>
        <style>{`
            .masonry-grid {
                column-count: 1;
                column-gap: 1rem;
            }
            @media (min-width: 768px) {
                .masonry-grid {
                    column-count: 2;
                }
            }
            @media (min-width: 1024px) {
                .masonry-grid {
                    column-count: 3;
                }
            }
        `}</style>
    </SectionWrapper>
);

const YouTubeSection = ({ projects }) => (
    <SectionWrapper>
        <div className="grid md:grid-cols-2 gap-8">
            {projects.map(p => (
                <div key={p.id} className="bg-gray-900/50 rounded-lg overflow-hidden border border-white/10">
                    <div className="aspect-video">
                        <iframe
                            src={`https://www.youtube.com/embed/${p.video_id}`}
                            title={p.title}
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="w-full h-full"
                        ></iframe>
                    </div>
                    <div className="p-6">
                        <h3 className="text-xl font-bold text-white">{p.title}</h3>
                    </div>
                </div>
            ))}
        </div>
    </SectionWrapper>
);


export default ProjectsPage;