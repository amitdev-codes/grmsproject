import { router } from '@inertiajs/react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { DataTableRoutes } from '@/types/data-table';

interface DataTableRowActionsProps<TData> {
    id: string;
    row: TData;
    routes: DataTableRoutes;
    label?: string;
    onView?: (row: TData) => void;
    onEdit?: (row: TData) => void;
    canDelete?: (row: TData) => boolean;
    extraActions?: (row: TData) => React.ReactNode;
}

function safeRoute(name: string, params?: unknown) {
    if (typeof route !== 'function') {
        console.warn(
            '[DataTableRowActions] `route()` is not defined globally — cannot build URL.',
        );

        return null;
    }

    return route(name, params);
}

export function DataTableRowActions<TData>({
    id,
    row,
    routes,
    label,
    onView,
    onEdit,
    canDelete,
    extraActions,
}: DataTableRowActionsProps<TData>) {
    const { t } = useTranslation();
    const showView = Boolean(onView || routes.view);
    const showEdit = Boolean(onEdit || routes.edit);
    const showDelete = Boolean(routes.destroy) && (canDelete?.(row) ?? true);

    const handleView = () => {
        if (onView) {
            return onView(row);
        }

        const url = safeRoute(routes.view as string, id);

        if (url) {
            router.visit(url);
        }
    };

    const handleEdit = () => {
        if (onEdit) {
            return onEdit(row);
        }

        const url = safeRoute(routes.edit as string, id);

        if (url) {
            router.visit(url);
        }
    };

    const handleDelete = () => {
        const url = safeRoute(routes.destroy as string, id);

        if (url) {
            router.delete(url, { preserveScroll: true });
        }
    };

    return (
        <div className="flex items-center gap-1.5">
            {extraActions?.(row)}
            {showView && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant="outline"
                            size="icon"
                            className={cn(
                                'h-7 w-7 rounded-md border-sky-200 bg-sky-50 text-sky-700 shadow-none',
                                'hover:bg-sky-100 hover:text-sky-800',
                                'dark:border-sky-800/70 dark:bg-sky-950/40 dark:text-sky-300 dark:hover:bg-sky-900/60 dark:hover:text-sky-200',
                            )}
                            onClick={handleView}
                        >
                            <Eye className="h-3.5 w-3.5" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent className="border-sky-700 bg-sky-700 fill-sky-700 text-white">
                        {t('menu.view')}
                    </TooltipContent>
                </Tooltip>
            )}

            {showEdit && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant="outline"
                            size="icon"
                            className={cn(
                                'h-7 w-7 rounded-md border-amber-200 bg-amber-50 text-amber-700 shadow-none',
                                'hover:bg-amber-100 hover:text-amber-800',
                                'dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-900/60 dark:hover:text-amber-200',
                            )}
                            onClick={handleEdit}
                        >
                            <Pencil className="h-3.5 w-3.5" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent className="border-amber-600 bg-amber-600 fill-amber-600 text-white">
                        {t('menu.edit')}
                    </TooltipContent>
                </Tooltip>
            )}

            {showDelete && (
                <AlertDialog>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <AlertDialogTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className={cn(
                                        'h-7 w-7 rounded-md border-red-200 bg-red-50 text-red-600 shadow-none',
                                        'hover:bg-red-100 hover:text-red-700',
                                        'dark:border-red-800/70 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-900/60 dark:hover:text-red-200',
                                    )}
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                            </AlertDialogTrigger>
                        </TooltipTrigger>
                        <TooltipContent className="border-red-600 bg-red-600 fill-red-600 text-white">
                            {t('menu.delete')}
                        </TooltipContent>
                    </Tooltip>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>
                                {t('menu.delete')}{' '}
                                {label ? `"${label}"` : t('menu.this_record')}?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                                {t('menu.cannot_be_undone')}
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>
                                {t('menu.cancel')}
                            </AlertDialogCancel>
                            <AlertDialogAction onClick={handleDelete}>
                                {t('menu.delete')}
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            )}
        </div>
    );
}
