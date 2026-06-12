import "./ArticlePortfolio.scss"
import React, {useEffect, useRef, useState} from 'react'
import Article from "/src/components/articles/base/Article.jsx"
import Transitionable from "/src/components/capabilities/Transitionable.jsx"
import {useViewport} from "/src/providers/ViewportProvider.jsx"
import {useConstants} from "/src/hooks/constants.js"
import AvatarView from "/src/components/generic/AvatarView.jsx"
import {Tag, Tags} from "/src/components/generic/Tags.jsx"
import ArticleItemPreviewMenu from "/src/components/articles/partials/ArticleItemPreviewMenu.jsx"
import {useLanguage} from "/src/providers/LanguageProvider.jsx"
import {filterPortfolioItems} from "/src/utils/portfolioSearch.js"

/**
 * @param {ArticleDataWrapper} dataWrapper
 * @param {Number} id
 * @return {JSX.Element}
 * @constructor
 */
function ArticlePortfolio({ dataWrapper, id }) {
    const [selectedItemCategoryId, setSelectedItemCategoryId] = useState(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')
    const searchInputRef = useRef(null)

    useEffect(() => {
        const t = setTimeout(() => setDebouncedSearch(searchQuery), 300)
        return () => clearTimeout(t)
    }, [searchQuery])

    const handleClearSearch = () => {
        setSearchQuery('')
        searchInputRef.current?.focus()
    }

    return (
        <Article id={dataWrapper.uniqueId}
                 type={Article.Types.SPACING_DEFAULT}
                 dataWrapper={dataWrapper}
                 className={`article-portfolio`}
                 selectedItemCategoryId={selectedItemCategoryId}
                 setSelectedItemCategoryId={setSelectedItemCategoryId}>
            <PortfolioSearchBar
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                onClear={handleClearSearch}
                inputRef={searchInputRef}/>
            <ArticlePortfolioItems
                dataWrapper={dataWrapper}
                selectedItemCategoryId={selectedItemCategoryId}
                debouncedSearch={debouncedSearch}
                onClearSearch={handleClearSearch}/>
        </Article>
    )
}

/**
 * @param {String} searchQuery
 * @param {Function} setSearchQuery
 * @param {Function} onClear
 * @param {Object} inputRef
 * @return {JSX.Element}
 * @constructor
 */
function PortfolioSearchBar({ searchQuery, setSearchQuery, onClear, inputRef }) {
    return (
        <div className="portfolio-search-wrapper" role="search">
            <label htmlFor="portfolio-search" className="visually-hidden">
                Search projects by title, tag, or description
            </label>
            <div className="portfolio-search-input-wrapper">
                <i className="fa-solid fa-magnifying-glass portfolio-search-icon" aria-hidden="true"/>
                <input
                    id="portfolio-search"
                    ref={inputRef}
                    type="search"
                    className="portfolio-search-input"
                    placeholder="Search by title, tag, or description..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    aria-label="Search projects by title, tag, or description"
                    autoComplete="off"
                />
                {searchQuery && (
                    <button
                        className="portfolio-search-clear"
                        onClick={onClear}
                        aria-label="Clear search">
                        <i className="fa-solid fa-xmark" aria-hidden="true"/>
                    </button>
                )}
            </div>
        </div>
    )
}

/**
 * @param {ArticleDataWrapper} dataWrapper
 * @param {String} selectedItemCategoryId
 * @param {String} debouncedSearch
 * @param {Function} onClearSearch
 * @return {JSX.Element}
 * @constructor
 */
function ArticlePortfolioItems({ dataWrapper, selectedItemCategoryId, debouncedSearch, onClearSearch }) {
    const constants = useConstants()
    const language = useLanguage()
    const viewport = useViewport()

    const categoryFiltered = dataWrapper.getOrderedItemsFilteredBy(selectedItemCategoryId)
    const filteredItems = filterPortfolioItems(categoryFiltered, debouncedSearch)

    const customBreakpoint = viewport.getCustomBreakpoint(constants.SWIPER_BREAKPOINTS_FOR_THREE_SLIDES)
    const itemsPerRow = customBreakpoint?.slidesPerView || 1
    const itemsPerRowClass = `article-portfolio-items-${itemsPerRow}-per-row`

    const refreshFlag = dataWrapper.categories?.length ?
        selectedItemCategoryId + "-" + language.getSelectedLanguage()?.id :
        language.getSelectedLanguage()?.id

    const liveStatus = debouncedSearch
        ? `${filteredItems.length} project${filteredItems.length !== 1 ? 's' : ''} found`
        : ''

    if (debouncedSearch && filteredItems.length === 0) {
        return (
            <>
                <div role="status" aria-live="polite" aria-atomic="true" className="visually-hidden">
                    {liveStatus}
                </div>
                <div className="portfolio-empty-state" role="status">
                    <i className="fa-solid fa-magnifying-glass portfolio-empty-icon" aria-hidden="true"/>
                    <p className="portfolio-empty-text">
                        No projects match <strong>&ldquo;{debouncedSearch}&rdquo;</strong>
                    </p>
                    <button className="portfolio-empty-reset btn" onClick={onClearSearch}>
                        Reset search
                    </button>
                </div>
            </>
        )
    }

    if(dataWrapper.categories?.length) {
        return (
            <>
                <div role="status" aria-live="polite" aria-atomic="true" className="visually-hidden">
                    {liveStatus}
                </div>
                <Transitionable id={dataWrapper.uniqueId}
                                refreshFlag={refreshFlag}
                                delayBetweenItems={100}
                                animation={Transitionable.Animations.POP}
                                className={`article-portfolio-items ${itemsPerRowClass}`}>
                    {filteredItems.map((itemWrapper, key) => (
                        <ArticlePortfolioItem itemWrapper={itemWrapper}
                                              key={key}/>
                    ))}
                </Transitionable>
            </>
        )
    }
    else {
        return (
            <>
                <div role="status" aria-live="polite" aria-atomic="true" className="visually-hidden">
                    {liveStatus}
                </div>
                <div className={`article-portfolio-items ${itemsPerRowClass} mb-3 mb-lg-2`}>
                    {filteredItems.map((itemWrapper, key) => (
                        <ArticlePortfolioItem itemWrapper={itemWrapper}
                                              key={key}/>
                    ))}
                </div>
            </>
        )
    }
}

/**
 * @param {ArticleItemDataWrapper} itemWrapper
 * @return {JSX.Element}
 * @constructor
 */
function ArticlePortfolioItem({ itemWrapper }) {
    return (
        <div className={`article-portfolio-item`}>
            <AvatarView src={itemWrapper.img}
                        faIcon={itemWrapper.faIcon}
                        style={itemWrapper.faIconStyle}
                        alt={itemWrapper.imageAlt}
                        className={`article-portfolio-item-avatar`}/>

            <ArticlePortfolioItemTitle itemWrapper={itemWrapper}/>
            <ArticlePortfolioItemBody itemWrapper={itemWrapper}/>
            <ArticlePortfolioItemFooter itemWrapper={itemWrapper}/>
        </div>
    )
}

/**
 * @param {ArticleItemDataWrapper} itemWrapper
 * @return {JSX.Element}
 * @constructor
 */
function ArticlePortfolioItemTitle({ itemWrapper }) {
    return (
        <div className={`article-portfolio-item-title`}>
            <h5 className={`article-portfolio-item-title-main`}
                dangerouslySetInnerHTML={{__html: itemWrapper.locales.title || itemWrapper.placeholder}}/>

            <div className={`article-portfolio-item-title-category text-2`}
                 dangerouslySetInnerHTML={{__html: itemWrapper.category?.label }}/>
        </div>
    )
}

/**
 * @param {ArticleItemDataWrapper} itemWrapper
 * @return {JSX.Element}
 * @constructor
 */
function ArticlePortfolioItemBody({ itemWrapper }) {
    return (
        <div className={`article-portfolio-item-body`}>
            <Tags className={`article-portfolio-item-body-tags`}>
                {itemWrapper.locales.tags && Boolean(itemWrapper.locales.tags.length) && itemWrapper.locales.tags.map((tag, key) => (
                    <Tag key={key}
                         text={tag}
                         variant={Tag.Variants.DARK}
                         className={`article-portfolio-item-body-tag text-1`}/>
                ))}
            </Tags>

            <div className={`article-portfolio-item-body-description text-2`}
                 dangerouslySetInnerHTML={{__html: itemWrapper.locales.text}}/>
        </div>
    )
}

/**
 * @param {ArticleItemDataWrapper} itemWrapper
 * @return {JSX.Element}
 * @constructor
 */
function ArticlePortfolioItemFooter({ itemWrapper }) {
    const hasPreview = itemWrapper.preview
    const hasPreviewLinks = itemWrapper.preview?.hasLinks
    const hasScreenshotsOrVideo = itemWrapper.preview?.hasScreenshotsOrYoutubeVideo

    const previewMenuAvailable = hasPreview && (hasPreviewLinks || hasScreenshotsOrVideo)
    if(!previewMenuAvailable)
        return <></>

    return (
        <div className={`article-portfolio-item-footer`}>
            <ArticleItemPreviewMenu itemWrapper={itemWrapper}
                                    spaceBetween={true}
                                    className={`article-portfolio-item-footer-menu`}/>
        </div>
    )
}

export default ArticlePortfolio
