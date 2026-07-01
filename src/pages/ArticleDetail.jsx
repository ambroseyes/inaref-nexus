import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ChevronRight, Calendar as CalIcon, User, ArrowLeft, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";
import moment from "moment";

export default function ArticleDetail() {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Article.get(id).then((a) => {
      setArticle(a);
      if (a.category) {
        base44.entities.Article.filter({ category: a.category, is_published: true }, "-created_date", 4).then((r) => {
          setRelated(r.filter((x) => x.id !== a.id).slice(0, 3));
        });
      }
      setLoading(false);
    });
  }, [id]);

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="w-8 h-8 border-4 border-synapse-linen border-t-synapse-deep rounded-full animate-spin" /></div>;
  if (!article) return <div className="text-center py-20 font-body">Article non trouvé.</div>;

  return (
    <>
      <div className="bg-synapse-linen border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2 text-sm text-synapse-slate font-body">
          <Link to="/" className="hover:text-synapse-deep">Accueil</Link>
          <ChevronRight className="w-4 h-4" />
          <Link to="/actualites" className="hover:text-synapse-deep">Actualités</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-synapse-deep font-medium truncate">{article.title}</span>
        </div>
      </div>

      <article className="py-12 lg:py-20">
        <div className="max-w-3xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-xs bg-[#00D1FF]/10 text-[#00D1FF] px-3 py-1 rounded-full font-medium font-body">{article.category}</span>
            <span className="text-sm text-synapse-slate flex items-center gap-1 font-body">
              <CalIcon className="w-3.5 h-3.5" /> {moment(article.publish_date || article.created_date).format("DD MMMM YYYY")}
            </span>
            {article.author && (
              <span className="text-sm text-synapse-slate flex items-center gap-1 font-body">
                <User className="w-3.5 h-3.5" /> {article.author}
              </span>
            )}
          </div>

          <h1 className="font-heading text-3xl lg:text-5xl font-bold text-synapse-deep leading-tight">{article.title}</h1>

          {article.excerpt && (
            <p className="text-synapse-slate text-xl mt-6 leading-relaxed font-body border-l-4 border-[#00D1FF] pl-6">{article.excerpt}</p>
          )}

          {article.image_url && (
            <div className="mt-10 rounded-2xl overflow-hidden shadow-lg">
              <img src={article.image_url} alt={article.title} className="w-full aspect-video object-cover" />
            </div>
          )}

          {article.content && (
            <div className="mt-10 prose prose-lg max-w-none font-body text-synapse-slate prose-headings:font-heading prose-headings:text-synapse-deep prose-a:text-[#00D1FF]">
              <ReactMarkdown>{article.content}</ReactMarkdown>
            </div>
          )}

          {article.tags && (
            <div className="mt-10 pt-6 border-t">
              <p className="text-sm text-synapse-slate font-body mb-2">Tags :</p>
              <div className="flex flex-wrap gap-2">
                {article.tags.split(",").map((tag) => (
                  <span key={tag} className="text-xs bg-synapse-linen text-synapse-slate px-3 py-1 rounded-full font-body">{tag.trim()}</span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center gap-4">
            <Link to="/actualites">
              <Button variant="outline" className="rounded-full font-body">
                <ArrowLeft className="w-4 h-4 mr-2" /> Retour aux actualités
              </Button>
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="py-16 bg-synapse-linen">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="font-heading text-2xl font-bold text-synapse-deep mb-8">Articles similaires</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {related.map((r) => (
                <Link key={r.id} to={`/actualites/${r.id}`} className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all">
                  {r.image_url && <img src={r.image_url} alt={r.title} className="w-full aspect-video object-cover" />}
                  <div className="p-6">
                    <span className="text-xs text-[#00D1FF] font-body">{r.category}</span>
                    <h3 className="font-heading text-lg font-semibold text-synapse-deep mt-1 group-hover:text-[#00D1FF] transition-colors line-clamp-2">{r.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}