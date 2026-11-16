package com.gavix.aigames;

import java.util.List;

interface AiGameSource {
    record Candidate(String source,String sourceId,String sourceUrl,String title,String creator,String creatorUrl,
            String playUrl,String thumbnailUrl,List<String> genres,List<String> models,List<String> languages,String accessStatus) {}
    record Link(String kind,String url) {}
    record Parsed(List<Candidate> games,List<Link> links,int excluded) {}
    Parsed parse(String url,String html);
    static String text(String value,int max) { return value==null?"":value.strip().substring(0,Math.min(max,value.strip().length())); }
    static List<String> labels(List<String> values) {return values.stream().map(v->text(v,80)).filter(v->!v.isBlank()).distinct().limit(20).toList();}
}
