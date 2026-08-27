import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bookmark, 
  Play, 
  Trash2, 
  Clock, 
  Sparkles, 
  Code2, 
  BookOpen, 
  Target, 
  CheckSquare, 
  ArrowRight 
} from 'lucide-react';
import api from '../api/client.js';
import { getCategoryBadge, getEnergyBadge } from '../utils/formatters.js';

const ICON_MAP = {
  Code2,
  BookOpen,
  Target,
  CheckSquare,
  Sparkles
};

export default function TemplateManager({ onSelectTemplate }) {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const res = await api.fetchTemplates();
      setTemplates(res.templates || []);
    } catch (err) {
      console.error('Failed to load templates:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLaunch = async (template) => {
    if (onSelectTemplate) {
      onSelectTemplate(template);
    } else {
      // Direct create session from template and navigate to active
      try {
        const res = await api.createSession({
          goalDescription: template.goal_description,
          durationMinutes: template.duration_minutes,
          energyLevel: template.energy_level,
          category: template.category,
          status: 'active',
          aiPlan: typeof template.ai_plan === 'string' ? JSON.parse(template.ai_plan) : template.ai_plan
        });
        navigate(`/session/active/${res.session.id}`);
      } catch (err) {
        console.error('Failed to launch template:', err);
      }
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await api.deleteTemplate(id);
      setTemplates(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      console.error('Failed to delete template:', err);
    }
  };

  if (loading) {
    return <div className="text-center py-8 text-xs text-slate-500 font-mono">Loading saved presets...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-indigo-400" />
            <span>Productivity Presets & Templates</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            One-click launch battle-tested focus workflows
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {templates.map((tpl) => {
          const Icon = ICON_MAP[tpl.icon] || Sparkles;
          const plan = typeof tpl.ai_plan === 'string' ? JSON.parse(tpl.ai_plan) : tpl.ai_plan;
          const taskCount = plan?.tasks?.length || 3;

          return (
            <div
              key={tpl.id}
              className="p-4 rounded-2xl glass-card border border-slate-800/80 hover:border-indigo-500/40 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 group-hover:scale-105 transition-transform">
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-mono font-bold text-cyan-300 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/20">
                      {tpl.duration_minutes}m
                    </span>
                  </div>
                </div>

                <h4 className="font-bold text-sm text-slate-100 group-hover:text-cyan-300 transition-colors line-clamp-1">
                  {tpl.title}
                </h4>
                
                <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                  {tpl.goal_description}
                </p>

                <div className="flex items-center gap-2 mt-3 text-[11px] text-slate-500">
                  <span>{taskCount} micro-tasks</span>
                  <span>•</span>
                  <span>{tpl.energy_level}</span>
                </div>
              </div>

              <div className="pt-4 mt-3 border-t border-slate-800/80 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleLaunch(tpl)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all group-hover:pr-3.5"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Launch Preset</span>
                </button>

                {tpl.id > 4 && (
                  <button
                    type="button"
                    onClick={(e) => handleDelete(tpl.id, e)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Delete Preset"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
