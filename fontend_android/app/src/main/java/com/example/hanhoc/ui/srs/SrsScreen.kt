package com.example.hanhoc.ui.srs

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.hanhoc.domain.UiResult

@Composable
fun SrsScreen(viewModel: SrsViewModel = hiltViewModel()) {
    val cards by viewModel.cards.collectAsStateWithLifecycle()
    val flipped by viewModel.flipped.collectAsStateWithLifecycle()

    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        Text("Ôn tập SRS", style = MaterialTheme.typography.headlineMedium)
        Spacer(Modifier.height(16.dp))

        when (val s = cards) {
            UiResult.Idle, UiResult.Loading -> Box(modifier = Modifier.fillMaxSize()) { CircularProgressIndicator() }
            is UiResult.Error -> Text(s.message, color = MaterialTheme.colorScheme.error)
            is UiResult.Success -> {
                val list = s.data
                if (list.isEmpty()) {
                    Text("Hiện không có thẻ nào đến hạn. 🎉", textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                    Spacer(Modifier.height(12.dp))
                    Button(onClick = viewModel::load, modifier = Modifier.fillMaxWidth()) { Text("Tải lại") }
                } else {
                    val card = list.first()
                    Card(
                        modifier = Modifier.fillMaxWidth().height(220.dp).clickable { viewModel.flip() },
                    ) {
                        Column(
                            modifier = Modifier.fillMaxSize().padding(16.dp),
                            verticalArrangement = Arrangement.Center,
                            horizontalAlignment = Alignment.CenterHorizontally,
                        ) {
                            val v = card.vocab
                            if (!flipped) {
                                Text(v?.hanzi ?: "?", style = MaterialTheme.typography.displayMedium)
                                Spacer(Modifier.height(8.dp))
                                Text("Nhấn để xem nghĩa", style = MaterialTheme.typography.bodySmall)
                            } else {
                                Text(v?.pinyin ?: "", style = MaterialTheme.typography.titleLarge)
                                Spacer(Modifier.height(8.dp))
                                Text(v?.meaningVi ?: "", textAlign = TextAlign.Center)
                            }
                        }
                    }
                    Spacer(Modifier.height(16.dp))
                    Text("Còn lại: ${list.size}")
                    Spacer(Modifier.height(12.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        EaseButton("Quên", 1, viewModel, card.id, Modifier.weight(1f))
                        EaseButton("Khó", 2, viewModel, card.id, Modifier.weight(1f))
                        EaseButton("OK", 3, viewModel, card.id, Modifier.weight(1f))
                        EaseButton("Dễ", 4, viewModel, card.id, Modifier.weight(1f))
                    }
                }
            }
        }
    }
}

@Composable
private fun EaseButton(label: String, ease: Int, vm: SrsViewModel, cardId: String, modifier: Modifier) {
    Button(onClick = { vm.review(cardId, ease) }, modifier = modifier) { Text(label) }
}

@Composable
private fun Box(modifier: Modifier, content: @Composable () -> Unit) {
    Column(
        modifier = modifier,
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
    ) { content() }
}
