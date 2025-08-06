"use client";

import { useState, useEffect } from "react";
import { Heart, Search, Calendar, Filter, RotateCcw, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { MandoCard } from "@/components/search/mando-card";
import { useFavorites } from "@/hooks/use-favorites";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function FavoritosPage() {
  const { 
    favorites, 
    loading, 
    searchFavorites, 
    getFavoritesByDate, 
    getFavoritesByMarca,
    formatAddedDate,
    updateFavoriteNotes,
    clearFavorites,
    favoritesCount
  } = useFavorites();

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "marca">("date");
  const [filteredFavorites, setFilteredFavorites] = useState(favorites);
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const [editingNotes, setEditingNotes] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");

  useEffect(() => {
    let filtered = searchFavorites(searchQuery);
    
    if (sortBy === "date") {
      filtered = [...filtered].sort((a, b) => b.addedAt - a.addedAt);
    } else {
      filtered = [...filtered].sort((a, b) => {
        const marcaA = a.mandoData.marca.toLowerCase();
        const marcaB = b.mandoData.marca.toLowerCase();
        if (marcaA < marcaB) return -1;
        if (marcaA > marcaB) return 1;
        return a.mandoData.modelo.localeCompare(b.mandoData.modelo);
      });
    }
    
    setFilteredFavorites(filtered);
  }, [searchQuery, sortBy, favorites, searchFavorites]);

  const handleClearAll = () => {
    if (showConfirmClear) {
      clearFavorites();
      setShowConfirmClear(false);
    } else {
      setShowConfirmClear(true);
    }
  };

  const handleNotesUpdate = (mandoId: string) => {
    updateFavoriteNotes(mandoId, noteText);
    setEditingNotes(null);
    setNoteText("");
  };

  const startEditingNotes = (mandoId: string, currentNotes?: string) => {
    setEditingNotes(mandoId);
    setNoteText(currentNotes || "");
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 text-center">
        <div className="animate-pulse">
          <Heart className="h-8 w-8 mx-auto mb-4 text-muted-foreground" />
          <p>Cargando favoritos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <Heart className="h-8 w-8 text-red-500 fill-current" />
            <h1 className="text-3xl font-bold tracking-tight">Mandos Favoritos</h1>
          </div>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Gestiona tu colección de mandos favoritos. Añade notas, busca y organiza 
            los mandos que más utilizas.
          </p>
          <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
            <span>{favoritesCount} favoritos</span>
            <span>•</span>
            <span>Máximo 50 permitidos</span>
          </div>
        </div>

        {favorites.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="text-xl font-semibold mb-2">Sin favoritos aún</h3>
            <p className="text-muted-foreground mb-6">
              Empieza agregando mandos a favoritos desde la página de búsqueda
            </p>
            <Button asChild>
              <a href="/search">
                <Search className="h-4 w-4 mr-2" />
                Buscar Mandos
              </a>
            </Button>
          </div>
        ) : (
          <>
            {/* Search and Filter Controls */}
            <div className="max-w-4xl mx-auto space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Buscar en favoritos (marca, modelo, chip, notas...)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-12"
                />
              </div>

              {/* Filter Controls */}
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">Ordenar por:</span>
                  <Button
                    variant={sortBy === "date" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSortBy("date")}
                  >
                    <Calendar className="h-4 w-4 mr-1" />
                    Fecha
                  </Button>
                  <Button
                    variant={sortBy === "marca" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSortBy("marca")}
                  >
                    Marca
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    {filteredFavorites.length} de {favoritesCount}
                    {searchQuery && " (filtrados)"}
                  </span>
                  {favoritesCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleClearAll}
                      className="text-destructive hover:text-destructive"
                    >
                      <RotateCcw className="h-4 w-4 mr-1" />
                      {showConfirmClear ? "¿Confirmar?" : "Limpiar todo"}
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Favorites Grid */}
            <div className="max-w-6xl mx-auto">
              {filteredFavorites.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredFavorites.map((favorite) => (
                    <div key={favorite.id} className="space-y-2">
                      <MandoCard 
                        mando={favorite.mandoData}
                        showActions={false}
                      />
                      
                      {/* Favorite-specific info */}
                      <Card className="bg-muted/30">
                        <CardContent className="p-3 space-y-2">
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>Agregado {formatAddedDate(favorite.addedAt)}</span>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="h-6 px-2"
                                  onClick={() => startEditingNotes(favorite.id, favorite.notes)}
                                >
                                  <FileText className="h-3 w-3 mr-1" />
                                  {favorite.notes ? "Editar nota" : "Agregar nota"}
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>
                                    Notas para {favorite.mandoData.marca} {favorite.mandoData.modelo}
                                  </DialogTitle>
                                  <DialogDescription>
                                    Agrega notas personales sobre este mando favorito
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <Textarea
                                    placeholder="Ej: Mando principal del taller, muy común en C4..."
                                    value={editingNotes === favorite.id ? noteText : favorite.notes || ""}
                                    onChange={(e) => setNoteText(e.target.value)}
                                    rows={4}
                                  />
                                  <div className="flex justify-end gap-2">
                                    <Button
                                      variant="outline"
                                      onClick={() => setEditingNotes(null)}
                                    >
                                      Cancelar
                                    </Button>
                                    <Button
                                      onClick={() => handleNotesUpdate(favorite.id)}
                                    >
                                      Guardar
                                    </Button>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </div>
                          
                          {favorite.notes && (
                            <p className="text-xs text-muted-foreground italic bg-background/50 p-2 rounded">
                              "{favorite.notes}"
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Search className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                  <h3 className="text-lg font-semibold mb-2">No se encontraron favoritos</h3>
                  <p className="text-muted-foreground">
                    Intenta modificar los términos de búsqueda
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}