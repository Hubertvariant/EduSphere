import { useState } from 'react';
import { Heart, MessageSquare, Send, Globe, Trash2, Camera, Plus, Check } from 'lucide-react';
import { Story, StoryComment, UserRole } from '../types';

interface FeedStoriesProps {
  stories: Story[];
  userRole: UserRole;
  currentUserName: string;
  onPostStory: (content: string, image: string | null) => void;
  onAddComment: (storyId: string, commentText: string) => void;
  onLikeStory: (storyId: string) => void;
}

export function FeedStories({
  stories,
  userRole,
  currentUserName,
  onPostStory,
  onAddComment,
  onLikeStory
}: FeedStoriesProps) {
  const [newStoryText, setNewStoryText] = useState('');
  const [mockImageSelected, setMockImageSelected] = useState<string | null>(null);
  const [activeCommentTexts, setActiveCommentTexts] = useState<Record<string, string>>({});

  const handlePost = () => {
    if (!newStoryText.trim()) return;
    onPostStory(newStoryText, mockImageSelected);
    setNewStoryText('');
    setMockImageSelected(null);
  };

  const handleCommentSubmit = (storyId: string) => {
    const text = activeCommentTexts[storyId];
    if (!text || !text.trim()) return;
    onAddComment(storyId, text);
    setActiveCommentTexts(prev => ({
      ...prev,
      [storyId]: ''
    }));
  };

  // Mock a quick drawing on horta or art for simulated story photo
  const handleSimulatePhoto = () => {
    // Standard cute canvas SVG simulation or base64 placeholder
    const sampleImages = [
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=400&auto=format&fit=crop', // kids classroom
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=400&auto=format&fit=crop', // work table
      'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&auto=format&fit=crop'  // garden nature
    ];
    const chosen = sampleImages[Math.floor(Math.random() * sampleImages.length)];
    setMockImageSelected(chosen);
  };

  return (
    <div className="space-y-6">
      {/* Create New Post (For Teachers and Leaders only) */}
      {(userRole === 'teacher' || userRole === 'leader') && (
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-4">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 font-extrabold flex items-center justify-center shrink-0">
              PR
            </div>
            <textarea
              id="new-story-input"
              rows={3}
              placeholder="Compartilhe o que está acontecendo na sala de aula hoje com as famílias..."
              value={newStoryText}
              onChange={e => setNewStoryText(e.target.value)}
              className="w-full text-sm p-3 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-400 resize-none"
            />
          </div>

          <div className="flex justify-between items-center border-t border-gray-50 pt-3">
            <div className="flex gap-2">
              <button
                id="story-photo-btn"
                onClick={handleSimulatePhoto}
                className="py-1.5 px-3 rounded-xl hover:bg-gray-50 border border-gray-200 text-gray-600 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <Camera className="w-4 h-4 text-blue-500" />
                {mockImageSelected ? 'Foto selecionada!' : 'Adicionar Foto'}
              </button>
              {mockImageSelected && (
                <button
                  id="story-photo-clear"
                  onClick={() => setMockImageSelected(null)}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                  title="Remover foto"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              id="publish-story-btn"
              onClick={handlePost}
              className="py-2 px-5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm shadow-md transition-all flex items-center gap-1.5"
            >
              Publicar
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>

          {mockImageSelected && (
            <div className="relative rounded-2xl overflow-hidden max-w-[150px] border border-gray-200">
              <img src={mockImageSelected} alt="Mock upload preview" className="object-cover w-full h-24" referrerPolicy="no-referrer" />
              <div className="absolute top-1 right-1 bg-green-500 text-white p-0.5 rounded-full">
                <Check className="w-3 h-3" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Feed List */}
      <div className="space-y-5">
        {stories.length === 0 ? (
          <div className="bg-white py-12 text-center rounded-3xl border border-gray-50 text-gray-400 text-sm">
            Nenhuma publicação registrada ainda. Comece postando novidades da turma! 📚🌱
          </div>
        ) : (
          stories.map(story => (
            <div key={story.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 space-y-4">
              {/* Post Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-100 to-indigo-100 text-indigo-700 font-extrabold flex items-center justify-center">
                    {story.teacherName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">{story.teacherName}</h4>
                    <p className="text-[10px] text-gray-400 font-semibold">{story.className} • {new Date(story.timestamp).toLocaleDateString('pt-BR')}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 bg-blue-50 text-blue-700 font-bold text-[10px] rounded-full uppercase">
                  Feed Fechado & Criptografado 🔒
                </span>
              </div>

              {/* Post Content */}
              <p className="text-gray-700 text-sm leading-relaxed">{story.content}</p>

              {story.image && (
                <div className="rounded-2xl overflow-hidden border border-gray-100 max-h-64 flex justify-center bg-gray-50">
                  <img src={story.image} alt="Story photo activity" className="object-cover w-full max-h-64" referrerPolicy="no-referrer" />
                </div>
              )}

              {/* Interactions Actions */}
              <div className="flex items-center gap-4 pt-2 border-t border-gray-50">
                <button
                  id={`like-btn-${story.id}`}
                  onClick={() => onLikeStory(story.id)}
                  className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-red-500 transition-colors"
                >
                  <Heart className="w-4 h-4" />
                  <span>{story.likes} Curtidas</span>
                </button>
                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500">
                  <MessageSquare className="w-4 h-4" />
                  <span>{story.comments.length} Comentários</span>
                </div>
              </div>

              {/* Comments Section */}
              <div className="space-y-2.5 pt-3 border-t border-gray-50 bg-gray-50/50 p-3 rounded-2xl">
                {story.comments.map(comment => (
                  <div key={comment.id} className="text-xs flex gap-2.5 items-start">
                    <div className="w-6 h-6 rounded-full bg-gray-200 text-gray-600 font-bold flex items-center justify-center shrink-0">
                      {comment.author[0]}
                    </div>
                    <div className="bg-white p-2.5 rounded-2xl border border-gray-100 flex-1">
                      <div className="flex justify-between">
                        <span className="font-bold text-gray-900">{comment.author} <span className="text-[9px] px-1.5 py-0.5 rounded bg-gray-100 font-bold text-gray-500 uppercase">{comment.role === 'teacher' ? 'Professor' : comment.role === 'parent' ? 'Responsável' : 'Escola'}</span></span>
                        <span className="text-[9px] text-gray-400 font-semibold">{new Date(comment.timestamp).toLocaleDateString('pt-BR')}</span>
                      </div>
                      <p className="text-gray-700 mt-1 leading-relaxed">{comment.text}</p>
                    </div>
                  </div>
                ))}

                {/* Add New Comment */}
                <div className="flex gap-2 pt-2 items-center">
                  <input
                    id={`comment-input-${story.id}`}
                    type="text"
                    placeholder="Escreva um comentário carinhoso..."
                    value={activeCommentTexts[story.id] || ''}
                    onChange={e => setActiveCommentTexts(prev => ({ ...prev, [story.id]: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && handleCommentSubmit(story.id)}
                    className="flex-1 text-xs p-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-400"
                  />
                  <button
                    id={`comment-submit-${story.id}`}
                    onClick={() => handleCommentSubmit(story.id)}
                    className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
