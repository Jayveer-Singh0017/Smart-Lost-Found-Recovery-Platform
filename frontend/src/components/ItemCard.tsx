import React from 'react';
import { Link } from 'react-router-dom';
import { ItemSummaryResponse } from '../types';
import { Badge } from './Badge';
import { MapPin, Calendar, Sparkles, Image as ImageIcon } from 'lucide-react';

interface ItemCardProps {
  item: ItemSummaryResponse;
}

export const ItemCard: React.FC<ItemCardProps> = ({ item }) => {
  return (
    <div className="group bg-white rounded-lg border border-[#E2E8F0] shadow-subtle hover:border-[#CBD5E1] hover:shadow-card transition-all duration-200 flex flex-col overflow-hidden">
      {/* Image / Placeholder */}
      <div className="relative aspect-[16/10] bg-[#F8FAFC] border-b border-[#E2E8F0] overflow-hidden flex items-center justify-center">
        {item.primaryImageUrl ? (
          <img
            src={item.primaryImageUrl}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-[#64748B]">
            <ImageIcon className="w-8 h-8 stroke-[1.5] mb-1 opacity-50" />
            <span className="text-xs font-medium">{item.categoryName}</span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex gap-1.5 flex-wrap">
          <Badge type={item.type} size="sm" />
          <Badge status={item.status} size="sm" />
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="text-[11px] font-semibold text-[#3B82F6] uppercase tracking-wider mb-1">
            {item.categoryName}
          </div>
          <Link to={`/items/${item.id}`} className="block">
            <h4 className="text-sm font-semibold text-[#0F172A] group-hover:text-[#3B82F6] transition-colors line-clamp-1">
              {item.title}
            </h4>
          </Link>

          <div className="mt-2.5 space-y-1 text-xs text-[#64748B]">
            <div className="flex items-center">
              <MapPin className="w-3.5 h-3.5 mr-1.5 text-[#64748B] flex-shrink-0" />
              <span className="truncate">{item.city} • {item.locationAddress}</span>
            </div>
            <div className="flex items-center">
              <Calendar className="w-3.5 h-3.5 mr-1.5 text-[#64748B] flex-shrink-0" />
              <span>Incident: {item.incidentDate}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
          <Link
            to={`/items/${item.id}`}
            className="text-xs font-medium text-[#334155] hover:text-[#0F172A] transition-colors py-1"
          >
            View Details →
          </Link>
          <Link
            to={`/items/${item.id}/matches`}
            className="inline-flex items-center text-xs font-medium text-[#172554] bg-[#F1F5F9] hover:bg-[#E2E8F0] px-2.5 py-1 rounded-md transition-colors"
            title="Check potential matches"
          >
            <Sparkles className="w-3 h-3 mr-1 text-[#3B82F6]" />
            Matches
          </Link>
        </div>
      </div>
    </div>
  );
};
